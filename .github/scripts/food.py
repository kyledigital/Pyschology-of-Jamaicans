"""Check BOJ, public JMD shelf prices and CAC grocery reports. No reader data."""
import calendar
import copy
import gzip
import hashlib
import html
import io
import json
import re
import sys
import time
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
from pathlib import Path
from urllib.request import Request, build_opener, HTTPRedirectHandler
from xml.etree import ElementTree as ET

JM = timezone(timedelta(hours=-5))
FILE = Path(__file__).resolve().parents[2] / 'assets/food-daily.json'
CAC = 'https://www.cac.gov.jm/portal/index.php/special-features/publications/category/21-consumer-alert'
BOJ = 'https://boj.org.jm/feed/?feed=fxrates'
EGATE = 'https://egate.boj.org.jm/egate/'
BD = 'https://bdgroceryja.com/products/'
CODES = ('USD', 'CAD', 'GBP', 'EUR')
# Public pages chosen individually. Match name, pack, exact SKU, currency and availability.
PICKS = {
    'somo-oats': ('foska-oats-400g', '036423350002', 'FOSKA OATS 400G'),
    'jos-oats': ('foska-oats-400g', 'FOSKA-OATS-400G', 'Foska Oats 400g'),
    'oats400': ('8cea3c18-ff8c-4769-a7e8-5feee2dcd8b3', '036423350002', 'Foska Oats 400g'),
    'oats225': ('4f09c6dd-dafb-43aa-b0b3-112721a037c4', '036423350019', 'Foska Oats 225g'),
    'sardines': ('36112b3d-e5f2-47f4-9d24-272148bcfefb', '055270961810', 'Grace Sardines in Vegetable Oil 106g'),
    'excel': ('68821f8d-d5b8-4e1e-a9af-a255f522b4c4', '052836140610', 'Excelsior Water Crackers 336g'),
    'classic': ('60dda177-f3df-4f1a-bc18-fa19fbe70edb', '055270961124', 'Grace Mackerel Classic 155g'),
    'betty': ('efa56b92-fab8-4c97-942c-594306d33f56', '752046151115', 'Betty Sweetened Condensed Milk 395g'),
    'lider': ('856f286a-f423-48b6-b90b-c260e298859b', '652672125477', 'Lider Vegetable Oil 500ml'),
    'lasco': ('5fab6b74-0e53-412b-9baa-4fb90bd0a2bd', '649747711062', 'Lasco Baked Beans 400g')
}


OTHER={'somo-oats':'https://www.croftshillsomo.com/product-page/',
       'jos-oats':'https://jamaicaonlineshop.com/product/'}


def source(key):
    return OTHER.get(key,BD)+PICKS[key][0]+('' if key in OTHER else '/')


class Direct(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def get(url, limit=2_000_000):
    req = Request(url, headers={'User-Agent': 'LearnJamaica-Food/1.0 (+https://learnjamaica.com/life-costs.html)'})
    with build_opener(Direct).open(req, timeout=18) as response:
        if response.url != url or response.status != 200:
            raise ValueError('unexpected source')
        data = response.read(limit + 1)
        if data[:2] == b'\x1f\x8b':
            data = gzip.GzipFile(fileobj=io.BytesIO(data)).read(limit + 1)
        if len(data) > limit:
            raise ValueError('size limit')
        return data


def require(value, why):
    if not value:
        raise ValueError(why)


def text(data):
    return ' '.join(html.unescape(re.sub('<[^>]+>', ' ', data.decode('utf-8', 'replace'))).split())


def checked_rates(day, pairs, now):
    require(date.fromisoformat(day) <= now and len(pairs) == 4, 'wrong rate date or currency count')
    buy = {}
    for code, rate, sale in pairs:
        require(code in CODES and code not in buy and 10 < float(rate) <= float(sale) < 1000, 'invalid FX pair')
        buy[code] = float(rate)
    return {'date':day, 'buy':buy}


def from_rss(data, now):
    require(b'<!DOCTYPE' not in data.upper(), 'unexpected feed')
    channel = ET.fromstring(data).find('channel')
    require(channel.findtext('title','').strip() == 'Bank of Jamaica', 'wrong publisher')
    item = channel.find('item')
    day = re.fullmatch(r'Daily Rates for (\d{4}-\d\d-\d\d)(?: 00:00:00)?',item.findtext('title','').strip())
    require(day, 'missing BOJ rate date')
    pairs = re.findall(r'\b(USD|CAD|GBP|EUR)\s+Buying Rate\s+(\d+(?:\.\d{1,4})?);?\s+\1\s+Selling\s+(\d+(?:\.\d{1,4})?)\b',item.findtext('description',''))
    return {**checked_rates(day[1],pairs,now),'source':BOJ}


def from_egate(data, now):
    table = text(data).split('Weighted Average Rates',1)[1].split('Volumes',1)[0].replace('EURO','EUR')
    day = re.search(r'(\d{1,2} [A-Za-z]{3} \d{4}) Buy Sell',table)
    pairs = re.findall(r'\b(USD|CAD|GBP|EUR)\s+\$([\d.]+)\s+\$([\d.]+)',table)
    return {**checked_rates(datetime.strptime(day[1], '%d %b %Y').date().isoformat(),pairs,now),'source':EGATE}


def retail(data, key):
    rows = [json.loads(js, parse_float=Decimal) for js in re.findall(r'<script\b[^>]*\btype=["\']application/ld\+json["\'][^>]*>(.*?)</script>',data.decode('utf8'),re.I | re.S)]
    if key=='jos-oats':
        rows=[p for row in rows if isinstance(row,dict) for p in row.get('@graph',[])]
    products = [r for r in rows if isinstance(r,dict) and r.get('@type') == 'Product']
    require(len(products)==1, 'ambiguous product')
    row = products[0]
    _, sku, name = PICKS[key]
    require(row['sku']==sku and row['name'].casefold().strip()==name.casefold(), 'different product')
    offer = row['offers']
    require(offer['@type']=='Offer' and offer['priceCurrency']=='JMD', 'different listing')
    if key in OTHER:
        require(offer.get('url')==source(key),'different product page')
    availability = offer.get('availability') or row.get('availability')
    if availability=='https://schema.org/OutOfStock':
        return None
    require(availability=='https://schema.org/InStock', 'stock unknown')
    cents = Decimal(str(offer['price']))*100
    require(cents == int(cents) and 100<=cents<=500000, 'invalid amount')
    return int(cents)


def norm(label):
    return re.sub('[^a-z0-9]','',label.lower())


def cell(words, top, bottom, left, right):
    return ' '.join(w[4] for w in words if top <= (w[1]+w[3])/2 < bottom and left <= (w[0]+w[2])/2 < right)


# Compare only known complete descriptions. Keep grades, size, brand and variety distinct.
ITEMS = {
    ('cornedbeefregularcanned340g','eve'):'corned',
    ('cornedbeefregularcanned340g','lasco'):'lascoBeef',
    ('mackerelcannedregularintomatosauce155g','grace'):'mackerel',
    ('mackerelcannedregularintomatosauce155g','brunswick'):'brunswick',
    ('sardinescannedinvegetableoil106g','grace'):'sardines',
    ('viennasausagesregularchicken140g','eve'):'vienna',
    ('bakedbeansregular400g','lasco'):'lasco',
    ('bakedbeansregular400g','kendel'):'kendel',
    ('broadbeansregular400g','kendel'):'broad',
    ('butterbeans300g','grace'):'butter',
    ('wholechickengradeafrozen1kg','bestdressed'):'best',
    ('wholechickengradeafrozen1kg','cb'):'cb',
    ('enrichedmilkpowder80g','lasco'):'milk',
    ('sweetenedcondensedmilk395g','betty'):'betty',
    ('sweetenedcondensedmilk385g','serge'):'serge',
    ('cookingoilvegetable500ml','lider'):'lider',
    ('cookingoilvegetable500ml','chef'):'chef',
    ('drinkingwater600ml','wata'):'wata',
    ('drinkingwater500ml','catherinespeak'):'peak',
    ('darksugarprepackaged1kg','jamaicagold'):'dark',
    ('darksugarprepackaged1kg','worthyparkestate'):'worthy',
    ('riceprepackagedlonggrain800g','grace'):'long',
    ('counterflour1kg','jfmills'):'flour',
    ('counterflour1kg','goldseal'):'gold',
    ('hardoughbreadwhitesliced2lbloaf','national'):'bread',
    ('hardoughbreadwheatsliced2lbloaf','national'):'wheat',
    ('watercrackers336g','national'):'crackers',
    ('watercrackers336g','excelsior'):'excel',
    ('tomatoketchup385g','grace'):'ketchup'
}

# Keys include both outlet and locality. Some column headings span shops.
TOWN = {
 'harbourviewshoppersfair':'Shoppers Fair, Harbour View',
 'crossroadshilo':'Hi-Lo, Cross Roads',
 'newkingstonafreshmarketplace':'aFresh MarketPlace, New Kingston',
 'newkingstonfreshapproach':'Fresh Approach, New Kingston',
 'constantspringhilomanorparkplaza':'Hi-Lo, Manor Park Plaza',
 'stonyhillmastermac':'Master Mac, Stony Hill',
 'redhillsroadleesfoodfair':'Lee’s Food Fair, Red Hills Road',
 'meadowbrookshoppersdelite':'Shoppers Delite, Meadowbrook',
 'havendalesupervalu':'Super Valu, Havendale',
 'rollingtontowngrants':'Grant’s, Rollington Town',
 'halfwaytreebrooklynclocktowerplaza':'Brooklyn, Half-Way Tree',
 'waterlooroadmegamart':'Mega Mart, Waterloo Road',
 'newkingstonjohnrwong':'John R Wong, New Kingston',
 'liguaneageneralfood':'General Food, Liguanea',
 'liguaneasovereign':'Sovereign, Liguanea',
 'barbicanhilo':'Hi-Lo, Barbican',
 'havendalefamilypride':'Family Pride, Havendale',
 'washingtonboulevardleesfoodfair':'Lee’s Food Fair, Washington Boulevard',
 'washingtonboulevardshoppersfair':'Shoppers Fair, Washington Boulevard',
 'washingtonboulevardsupershoppersfair':'Super Shoppers Fair, Washington Boulevard'
}
# Reviewed groups of merged headers. Never infer locations for new layouts.
REGIONS = {
 'stannstjames': ('brownsbrownstown|towntengda|sthewss|annsbaytsosltd|ochoriosliurexo|discoverybaynewplus|bestvalue|montegobayconsumersmeatplus|hilobasix',
    'Brown’s Town Supermarket, Brown’s Town|Tengda, Brown’s Town|Hews’s, St. Ann’s Bay|Tso’s, St. Ann’s Bay|Liu Rexo, Ocho Rios|New Plus, Discovery Bay|Best Value, Montego Bay|Consumers’ Meat Plus, Montego Bay|Hi-Lo Basix, Montego Bay'),
 'stjamesstthomas': ('bestvalue|montegobayconsumersmeatplus|hilobasix|anymoney|seaforthbasicneeds|classicsupershop|morantbayessentialdiscountmart|joong|yallahsluckyside',
    'Best Value, Montego Bay|Consumers’ Meat Plus, Montego Bay|Hi-Lo Basix, Montego Bay|Any Money, Seaforth|Basic Needs, Seaforth|Classic Super Shop, Morant Bay|Essential Discount Mart, Morant Bay|Joong, Morant Bay|Lucky Side, Yallahs'),
 'stmaryclarendon': ('annottoaeon|baybetterbetter|portmariagiantfamilymart|fourpathssuperplus|frankfieldlavender|lioneltownworwoconvenient|floyds|maypenjrsbargainworld|shoppersfair',
    'Aeon, Annotto Bay|Better & Better, Annotto Bay|Giant Family Mart, Port Maria|Super Plus, Four Paths|Lavender, Frankfield|Worwo Convenient, Lionel Town|Floyd’s, May Pen|JRs Bargain World, May Pen|Shoppers Fair, May Pen'),
 'westmorelandstelizabeth': ('littlelondonchandonsons|bestco|savannalamardy|hilo|negrilvaluemaster|blackriversnc|junctionshoppersfair|santafedlin|cruzsantachoice',
    'Chandon & Sons, Little London|Bestco, Savanna-la-Mar|D&Y, Savanna-la-Mar|Hi-Lo, Negril|Value Master, Negril|SNC, Black River|Shoppers Fair, Junction|Fedlin, Santa Cruz|Santa Choice, Santa Cruz')
}
SPANISH = 'AJ’s, Spanish Town|Hi-Lo, Spanish Town|Shop ‘N’ Save, Spanish Town|Shoppers Fair, Spanish Town'
CATHERINE = {
 'oldharboursamparscashcarry|hiloportmorepines|independencecity|portmoremegamart|shoppersfairportmoremall|ajs|spanishhilo|townshopnsave|shoppersfair':
    'Sampar’s, Old Harbour|Hi-Lo, Portmore Pines|Independence City, Portmore|MegaMart, Portmore|Shoppers Fair, Portmore Mall|'+SPANISH,
 'hiloportmorepines|independencecity|portmorejoong|progressivegrocersportmorepines|shoppersfairportmoremall|ajs|spanishhilo|townshopnsave|shoppersfair':
    'Hi-Lo, Portmore Pines|Independence City, Portmore|Joong, Portmore|Progressive Grocers, Portmore Pines|Shoppers Fair, Portmore Mall|'+SPANISH
}

def outlets(words, offset):
    low, high = (127,190) if offset==0 else (730,793)
    keys = [norm(cell(words,low,high,195+i*67.2,195+(i+1)*67.2)).replace('supermarket','') for i in range(9)]
    area = norm(cell(words,low-19,low,0,800))
    if not offset:
        require(area=='corporatearea', 'unexpected area label')
        for i,k in enumerate(keys[:-1]):
            if k == 'newafreshmarketplace' and keys[i+1].startswith('kingston'):
                keys[i]='newkingstonafreshmarketplace'
                keys[i+1]='new'+keys[i+1]
            if k=='generalfood' and keys[i+1]=='liguaneasovereign':
                keys[i]='liguaneageneralfood'
            if k=='washingtonleesfoodfair' and keys[i+1]=='boulevardshoppersfair':
                keys[i]='washingtonboulevardleesfoodfair'
                keys[i+1]='washingtonboulevardshoppersfair'
        return [TOWN.get(k) for k in keys]
    signature = '|'.join(keys)
    if area == 'stcatherine':
        names = CATHERINE.get(signature)
    else:
        expected, names = REGIONS.get(area,('',None))
        if expected!=signature:
            names = None
    return names.split('|') if names else [None]*9


def parse_sheet(data, slug, today):
    # Ignore decorative colours. Read physical table cells, including empty cells.
    import pymupdf
    require(data.startswith(b'%PDF-'),'not a survey PDF')
    with pymupdf.open(stream=data, filetype='pdf') as doc:
        require(len(doc)==1 and abs(doc[0].rect.width-799)<2 and abs(doc[0].rect.height-1440)<2, 'new CAC page layout')
        page=doc[0]
        words=sorted(page.get_text('words'),key=lambda w:(round(w[1]/2),w[0]))
        lines=sorted(set(round(d['rect'].y0) for d in page.get_drawings()
                         if d['rect'].width>616 and d['rect'].x0<124 and d['rect'].height<1))
    title=cell(words,75,108,0,800)
    stamp=re.fullmatch(r'Survey of Grocery Items\s*[–-]\s*([A-Za-z]+)\s+(\d+)\s*[–-]\s*(\d+),?\s+(\d{4})',title,re.I)
    require(stamp,'missing printed survey date')
    month=list(calendar.month_name).index(stamp[1].title())
    start,end=[date(int(stamp[4]),month,int(d)) for d in (stamp[2],stamp[3])]
    require(start<=end<=today and (end-start).days<=7, 'unexpected survey dates')
    require(len(lines)==42 and all(abs(lines[i]-v)<=3 for i,v in [(0,191),(20,704),(21,793),(41,1302)]),'new table grid')
    # Retain reviewed columns only. A new regional header needs an editorial review.
    quotes={}
    for offset in (0,21):
        names=outlets(words,offset)
        require(len(set(filter(None,names)))==len(list(filter(None,names))), 'duplicate outlet')
        grid=lines[offset:offset+21]
        require(all(15<=b-a<=55 for a,b in zip(grid,grid[1:])), 'row shift')
        cells=[(cell(words,a,b,0,112),cell(words,a,b,112,194)) for a,b in zip(grid,grid[1:])]
        for i,(label,brand) in enumerate(cells):
            # Two chicken brands share one description in the printed table.
            if norm(brand) in ('cb','bestdressed'):
                ix=i if norm(brand)=='bestdressed' else i-1
                if ix<0 or [norm(v[1]) for v in cells[ix:ix+2]]!=['bestdressed','cb']:
                    continue
                label=' '.join(v[0] for v in cells[ix:ix+2])
            item=ITEMS.get((norm(re.sub(r'\[(TX|NT)\]', '',label,flags=re.I)),norm(brand)))
            if not item:
                continue
            for j,name in enumerate(names):
                if not name:
                    continue
                data_cell=cell(words,grid[i],grid[i+1],194+j*67.2,194+(j+1)*67.2)
                price=re.fullmatch(r'(\d{1,5}\.\d\d)( \(On Special\))?',data_cell,re.I)
                if not price:
                    continue
                cents=int(Decimal(price[1])*100)
                require(100 <= cents <= 1_000_000, 'price outside bounds')
                shop=quotes.setdefault(name,{})
                require(item not in shop,'duplicate quote')
                shop[item]=[cents,1] if price[2] else [cents]
    require(len(quotes)>=5 and sum(map(len,quotes.values()))>=28, 'too few verified matches')
    return {'start':start.isoformat(),'end':end.isoformat(),'pdf':slug,'shops':quotes,
            'sha256':hashlib.sha256(data).hexdigest()}


def releases(data):
    links=re.findall(r'21-consumer-alert\?download=(\d+(?::|%3A)[a-z0-9-]*grocery[a-z0-9-]+)["\']',data.decode('utf8','replace'),re.I)
    return list(dict.fromkeys(s.replace('%3A',':').replace('%3a',':') for s in links if 'agricultur' not in s.lower()))


def update_surveys(previous, today, fetch):
    links=releases(fetch(CAC))
    require(links and len(links)<101,'no survey index')
    existing={s['pdf']:s for s in previous}
    high=max([int(s.split(':')[0]) for s in existing]+[0])
    # Keep six initial editions, then add newer reports and detect corrections to the latest one.
    targets=([k for k in links if int(k.split(':')[0])>high]+[links[0]]) if previous else links[:6]
    require(len(targets)<=8,'review delayed releases')
    for slug in dict.fromkeys(targets):
        raw=fetch(CAC+'?download='+slug,5_000_000)
        if existing.get(slug,{}).get('sha256')==hashlib.sha256(raw).hexdigest():
            continue
        sheet=parse_sheet(raw,slug,today)
        if slug in existing:
            require(sheet['end']==existing[slug]['end'],'changed date')
        existing[slug]=sheet
    history=sorted(existing.values(),key=lambda sheet:sheet['end'])
    require(len({s['end'] for s in history})==len(history),'two releases for the same date')
    return history[-16:]


def update_fx(prior, today, fetch):
    choices=[]
    for url,parser in [(BOJ,from_rss),(EGATE,from_egate)]:
        try:
            rates=parser(fetch(url,300000),today)
            require(not prior or rates['date']>=prior['date'],'backdated rates')
            if prior:
                require(all(.75 < rates['buy'][k]/prior['buy'][k] < 1.25 for k in CODES), 'rate requires review')
            choices.append(rates)
            if rates['date']==today.isoformat():
                break
        except Exception:
            continue
    require(choices,'no confirmed rates')
    newest=max(choices,key=lambda r:r['date'])
    require(all(r['date']!=newest['date'] or r['buy']==newest['buy'] for r in choices),'BOJ sources disagree')
    return newest


def add_price(history, day, cents):
    # One point per Jamaica date, even when the retry and an editor run on the same day.
    require(not history or history[-1][0]<=day,'out of order check')
    if cents is not None:
        valid=[price for _,price in history if price]
        if valid:
            require(.45 <= cents/valid[-1] <= 2.2, 'unusual change for review')
    return ([p for p in history if p[0]!=day]+[[day,cents]])[-93:]


def build(old, today, fetch=get, pause=time.sleep, *, recheck=False):
    data=copy.deepcopy(old)
    day=today.isoformat()
    checks=data.setdefault('checks',{})
    def attempt(key, fn):
        status=checks.setdefault(key,{})
        status['attempt']=day
        try:
            data[key]=fn()
            status.update({'ok':True,'checked':day})
        except Exception as e:
            print(key,'needs review:',type(e).__name__)
            status['ok']=False
    attempt('fx',lambda:update_fx(old.get('fx'),today,fetch))
    attempt('reports',lambda:update_surveys(old.get('reports',[]),today,fetch))
    retail_data=data.setdefault('online',{})
    unavailable=set()
    for key,(product,sku,name) in PICKS.items():
        record=retail_data.setdefault(key,{'id':product,'sku':sku,'history':[]})
        if not recheck and record.get('checked')==day and record.get('ok'):
            continue
        host=OTHER.get(key,BD)
        if host in unavailable:
            record['ok']=False
            continue
        try:
            require((product,sku)==(record['id'],record['sku']),'SKU changed')
            price=retail(fetch(source(key),3_200_000 if key in OTHER else 250000),key)
            record.update(history=add_price(record['history'],day,price),checked=day,ok=True)
        except Exception as e:
            record['ok']=False
            print('Listing',key,'needs review:',type(e).__name__)
            if getattr(e,'code',0) in (403,429):
                unavailable.add(host)
        pause(1.5)
    complete=all(retail_data.get(k,{}).get('ok') and retail_data[k].get('checked')==day for k in PICKS)
    checks['online']={'attempt':day,'ok':complete}
    if complete:
        checks['online']['checked']=day
    data['version']=1
    return data


def validate(data):
    require(data['version']==1 and bool(data.get('reports')), 'need initial survey')
    fx=data['fx']
    require(set(fx['buy'])==set(CODES) and fx['source'] in (BOJ,EGATE),'invalid currency list')
    for s in data['reports']:
        require(re.fullmatch(r'\d+:[a-z0-9-]+',s['pdf']) and s['start']<=s['end'],'bad survey')
        for prices in s['shops'].values():
            require(all(item in ITEMS.values() and len(amt) in (1,2) and 100<=amt[0]<=1_000_000 for item,amt in prices.items()),'bad quote')
    require(set(data['online']).issubset(PICKS),'unexpected product')
    for k,r in data['online'].items():
        require((r['id'],r['sku'])==PICKS[k][:2],'not the same product')
        require(all(p is None or type(p) is int and 100<=p<=500000 for _,p in r['history']),'bad product data')


def main():
    now=datetime.now(JM).date()
    prior=json.loads(FILE.read_text(encoding='utf-8')) if FILE.exists() else {}
    if '--check' in sys.argv or '--fresh' in sys.argv:
        validate(prior)
        if '--fresh' in sys.argv:
            require(all(v.get('checked')==now.isoformat() and v['ok'] for v in prior['checks'].values()),'incomplete daily check')
            require((now-date.fromisoformat(prior['fx']['date'])).days<=5,'FX feed stale')
        return
    data=build(prior,now,recheck='--recheck' in sys.argv)
    validate(data)
    print('Jamaica date',now,'· BOJ',data['fx']['date'],'· CAC',data['reports'][-1]['end'],
          '· online prices checked',sum(r.get('checked')==now.isoformat() for r in data['online'].values()))
    FILE.write_text(json.dumps(data,sort_keys=True,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')


if __name__=='__main__':
    main()
