"""Update a public link index. Use feed titles only. No keys, article bodies, author details or external models."""
from datetime import datetime, date, timezone, timedelta
from email.utils import parsedate_to_datetime
from html import unescape
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, build_opener, HTTPRedirectHandler
from xml.etree import ElementTree
import json, re, sys, time

ROOT = Path(__file__).resolve().parents[2]
TARGET = ROOT / 'assets/pulse-auto.json'
EDITORIAL = ROOT / 'assets/pulse-daily.json'
JM = timezone(timedelta(hours=-5))
PRESS = {'Nationwide 90FM': 'nationwideradiojm.com', 'JIS': 'jis.gov.jm'}
LETTERS = 'https://jamaica-gleaner.com'
LETTER = re.compile(r'/article/letters/\d{8}/[a-z0-9][a-z0-9-]{2,200}')
# Broad beats. These are lookup aids, never a sentiment label.
BEATS = {
 'Food & farming':r'farms?|farming|farmers?|agricultur\w+|crops?|coffee|vegetables?|sorrel|food|bananas?|sugar|fisher\w*',
 'Bills & prices':r'inflation|prices?|living costs?|cost of living|electricity|energy|wages?|salaries|pay rise|groceries|afford\w*',
 'Transport & roads':r'aircraft|aviation|traffic|roads?|drivers?|highway|tolls?|motorists?|taxis?|buses|bypass|pedestrians?|potholes?|transport',
 'Homes & land':r'nht|mortgages?|land titles?|housing|homes?|shelters?|homeless|rent|tenants?|ns[h]?p',
 'Schools & training':r'schools?|students?|education|teachers?|scholarships?|university|pupils?|gsat|csec|exams?',
 'Health care':r'medical|hospitals?|health|healthcare|doctors?|patients?|nurses?|clinic|surgery|laboratory|surgeries',
 'Water & sanitation':r'water|outages?|utilities|utility|sewage|sanitation|garbage|wastewater|drainage|nwc',
 'Public services':r'post office|postal|public services?|municipal|parishes|local government|government agencies',
 'Sports':r'glenmuir|schoolboy|jpl|olivier shield|championships?|sports?|football|athletes?|cricket|netball|sprinter|reggae (?:boyz|girlz)',
 'Arts & culture':r'culture|arts?|culture|theatre|reggae|dancehall|music|singers?|concert|festival|artists?|entertainment|heritage',
 'Work & business':r'entrepreneurs?|business(?:es)?|labour|employment|jobs?|companies|tourism|exports?|workplace|workers?|economy|economic',
 'Weather & recovery':r'weather|rainfall|flood\w*|climate|hurricane|melissa|drought|storm|disaster|rebuild\w*|el nino',
 'Nature & coast':r'forests?|beaches|coastal|environment\w*|shoreline|reefs?|conservation|pollution',
 'Government':r'presidency|elections?|elected|parliament\w*|politic\w*|senate|jlp|pnp|councillors?|opposition|prime minister|cabinet',
 'Public finances':r'taxes|taxation|taxpayers?|national budget|procurement|audit\w*|public funds?|spending',
 'Safety & justice':r'violence|police|crime|criminal|justice|murder\w*|assault|killings?|jcf|court|injunction|arrest\w*|safety',
 'Children & family':r'children|families|boys|child|parents?|fathers?|mothers?|youth',
 'Technology':r'technology|artificial intelligence|data cent\w*|ai|digital|internet|cyber\w*',
}
def beats(lead, body):
    def score(rule):
        return 6*len(re.findall(r'\b(?:'+rule+r')\b',lead,re.I))+min(5,len(re.findall(r'\b(?:'+rule+r')\b',body,re.I)))
    scores=[(score(r),name) for name,r in BEATS.items()]
    return [name for pts,name in sorted(scores,reverse=True) if pts>=2 or pts>0 and max(scores)[0]<2][:2]

def tone(paragraphs):
    """Only direct, affirmative first-person constructions outside quotations qualify."""
    groups=set()
    for p in paragraphs:
        for sentence in re.split(r'(?<=[.!?])\s+',p):
            s=sentence.strip().lower().replace('’',"'")
            if re.search(r'[“”"?]|\b(?:not|never|if|unless|would|could|might|didn.t|hardly|neither|nor|but|although|sarcasm)\b',s):
                continue
            # Allow a short introductory clause, without borrowing a quote or a negated phrase.
            s=re.sub(r"^(?:from|as|after|at|in|on) [^,]{1,125}, +(?=i |we )","",s)
            if re.match(r"^(?:i(?: am|'m| feel| remain)|we(?: are|'re| feel| remain)) (?:very |deeply |really |so )?(?:hopeful|pleased|thankful|optimistic|grateful|relieved|delighted|encouraged|proud)\b|^(?:i|we) (?:welcome (?:the|this)|appreciate the|am writing to thank|wish to thank|commend the|thank the)\b",s):
                groups.add('hope')
            if re.match(r"^(?:i(?: am|'m| feel| remain)|we(?: are|'re| feel| remain)) (?:very |deeply |increasingly |extremely |really |so )?(?:worried|afraid|dismayed|frustrated|shocked|distressed|disappointed|troubled|concerned|alarmed|saddened|disturbed|struggling|angry)\b|^(?:i|we) (?:fear that|worry that|see (?:glaring |serious )?red flags|(?:write|wish|am writing) to express (?:my |our )?(?:deep |grave |serious )?(?:concern|concerns|alarm|frustration|disappointment))\b",s):
                groups.add('pressure')
    return 'mixed' if len(groups)>1 else next(iter(groups),'other')

class DirectOnly(HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):
        return None

def get(url):
    req=Request(url,headers={'User-Agent':'JamaicaPulse/1.0 (+https://jamaicanpsychology.kylehector.com/people.html)'})
    with build_opener(DirectOnly).open(req,timeout=10) as res:
        raw=res.read(3500001)
        if res.status!=200 or len(raw)>3500000 or not raw.strip():
            raise ValueError('invalid source response')
        return raw

def plain(t):
    return ' '.join(unescape(re.sub(r'<[^>]+>', ' ', t)).split())

def valid(url,kind):
    u=urlsplit(url)
    if u.scheme!='https' or u.query or u.fragment or not url.isascii():
        return False
    if kind=='letter':
        return u.netloc=='jamaica-gleaner.com' and bool(LETTER.fullmatch(u.path))
    return u.netloc in PRESS.values() and bool(re.fullmatch(r'/[a-z0-9][a-z0-9-]{3,230}/?',u.path))

def active(stamp,now):
    return stamp.tzinfo is not None and stamp<=now and (now.date()-stamp.astimezone(JM).date()).days<4

def reports(publisher,now):
    host=PRESS[publisher]
    raw=get('https://'+host+'/feed/')
    if re.search(rb'<!DOCTYPE|<!ENTITY',raw,re.I):
        raise ValueError('unsupported feed')
    rows=[]
    for item in ElementTree.fromstring(raw).iter('item'):
        source=(item.findtext('link') or '').split('?')[0]
        try:
            stamp=parsedate_to_datetime(item.findtext('pubDate') or '')
        except (ValueError,TypeError,OverflowError):
            continue
        cats=[a.text or '' for a in item.findall('category')]
        if not valid(source,'report') or urlsplit(source).hostname!=host or not active(stamp,now):
            continue
        if any('international' in c.lower() for c in cats):
            continue
        headline=plain(item.findtext('title') or '')
        tags=beats(headline,plain(item.findtext('description') or ''))
        if not tags:continue
        row={'source':source,'date':stamp.astimezone(JM).date().isoformat(),'topics':tags,
             'published':stamp.astimezone(JM).isoformat(timespec='seconds')}
        if 2<=len(headline)<=180 and len(headline.split())<=25 and not re.search(r'[<>]',headline):
            row['headline']=headline
        rows.append(row)
    return rows

def letter_row(link,doc,now):
    if not valid(link,'letter'):return None
    match=re.search(r'"datePublished"\s*:\s*"([^"]+)"',doc)
    if not match:return None
    when=datetime.fromisoformat(match[1])
    if not active(when,now):return None
    parts=[plain(p) for p in re.findall(r'<p\b[^>]*>(.*?)</p>',doc,re.I|re.S)]
    # Skip group reactions, editorials, lists and letters where boundaries cannot be identified.
    start=next((i for i,p in enumerate(parts) if re.fullmatch(r'(?:Dear |The )?Editor[, ]*(?:Sir|Madam)?[:., !]*',p,re.I)),None)
    if start is None:return None
    body=[]
    for p in parts[start+1:]:
        if len(p)<60 and p.isupper():break
        if re.search(r'sign up|newsletter|email address|headlines delivered',p,re.I):break
        if len(p)>15:body.append(p)
    if not body:return None
    tags=beats(link.rsplit('/',1)[1].replace('-',' '),' '.join(body[:10]))
    if not tags:return None
    return {'date':when.astimezone(JM).date().isoformat(),'source':link,'topics':tags,'tone':tone(body[:10])}

def letters(now,known):
    html=get(LETTERS+'/letters').decode('utf-8','replace')
    links=dict.fromkeys(re.findall(r'href="(?:/index(?:%2[Ee]|\.)php)?(/article/letters/\d{8}/[a-z0-9-]+)"',html))
    if not links:raise ValueError('letters section missing')
    rows=[]
    for path in list(links)[:12]:
        url=LETTERS+path
        if not valid(url,'letter') or 'readers-reactions' in path:continue
        if not 0<=(now.date()-datetime.strptime(path.split('/')[3],'%Y%m%d').date()).days<=3:continue
        if url in known:
            rows.append(known[url])
            continue
        time.sleep(.65)
        try:row=letter_row(url,get(url).decode('utf-8','replace'),now)
        except Exception:continue
        if row:rows.append(row)
    return rows

# Separate from the poll, reader letters and topic tallies. Keep link labels
# and publication times only. No third-party widgets or visitor-side API calls.
CHANNELS={'gleaner':'UCV2EtSzQ09E656SR4zcRvSA','observer':'UCeCv4yMwEj4axO4c_0Nr6ng'}
OUTLETS={
 'gleaner':'https://jamaica-gleaner.com/feed/news.xml',
 'observer':'https://www.jamaicaobserver.com/app-feed-category/?category=news',
 **{k+'-video':'https://www.youtube.com/feeds/videos.xml?channel_id='+v for k,v in CHANNELS.items()}
}
STORY_URL={
 'gleaner':re.compile(r'https://jamaica-gleaner\.com/article/news/\d{8}/[a-zA-Z0-9%_-]{2,225}/?'),
 'observer':re.compile(r'https://www\.jamaicaobserver\.com/\d{4}/\d\d/\d\d/[a-z0-9%_-]{2,240}/?')
}
def press_url(key,url):
    if key.endswith('-video'):
        return bool(re.fullmatch(r'https://www\.youtube\.com/watch\?v=[\w-]{11}',url,re.ASCII))
    return bool(STORY_URL[key].fullmatch(url))

def press_rows(key,now):
    raw=get(OUTLETS[key])
    if re.search(rb'<!DOCTYPE|<!ENTITY',raw,re.I):raise ValueError('invalid document')
    tree=ElementTree.fromstring(raw)
    channel=CHANNELS.get(key.removesuffix('-video')) if key.endswith('-video') else None
    channel_path='https://www.youtube.com/channel/'+channel if channel else ''
    if channel and tree.findtext('{*}author/{*}uri')!=channel_path:raise ValueError('wrong channel')
    items=tree.findall('{*}entry') if channel else tree.findall('./channel/item')
    if not items:raise ValueError('missing items')
    picked={}
    for item in items:
        label=plain(item.findtext('{*}title') or '')
        if len(label)<3 or len(label)>180 or len(label.split())>25 or re.search(r'[<>]',label):continue
        try:
            if channel:
                if item.findtext('{*}channelId')!=channel or item.findtext('{*}author/{*}uri')!=channel_path:continue
                stamp=datetime.fromisoformat(item.findtext('{*}published').replace('Z','+00:00'))
                url='https://www.youtube.com/watch?v='+(item.findtext('{*}videoId') or '')
            else:
                stamp=parsedate_to_datetime(item.findtext('pubDate') or '')
                url=(item.findtext('link') or '').strip().split('?')[0].split('#')[0]
                # Drupal's news feed still emits http links for the HTTPS site.
                if url.startswith('http://jamaica-gleaner.com/'):url='https:'+url[5:]
        except (TypeError,ValueError,AttributeError,OverflowError):continue
        if not stamp.tzinfo or not now-timedelta(days=7)<=stamp<=now or not press_url(key,url):continue
        picked[url]={'title':label,'url':url,'published':stamp.astimezone(JM).isoformat(timespec='seconds')}
    if not picked:raise ValueError('no recent verifiable entries')
    return sorted(picked.values(),key=lambda row:row['published'],reverse=True)[:6]

def validate_press(links,day):
    if not isinstance(links,dict) or set(links)-set(OUTLETS):raise ValueError('news sources')
    seen=set()
    for key,feed in links.items():
        checked=datetime.fromisoformat(feed['checked'])
        if (set(feed)!={'checked','items'} or not checked.tzinfo or checked.astimezone(JM).date()>day
                or not 1<=len(feed['items'])<=6):raise ValueError('news check')
        for row in feed['items']:
            stamp=datetime.fromisoformat(row['published'])
            if (set(row)!={'title','url','published'} or not stamp.tzinfo or not checked-timedelta(days=7)<=stamp<=checked
                    or not 2<len(row['title'])<=180 or len(row['title'].split())>25 or re.search(r'[<>]',row['title'])
                    or not press_url(key,row['url']) or row['url'] in seen):raise ValueError('news link')
            seen.add(row['url'])

def news_desk(now,old):
    result={}
    for key in OUTLETS:
        try:
            result[key]={'checked':now.astimezone(JM).isoformat(timespec='seconds'),'items':press_rows(key,now)}
        except Exception as exc:
            print('Feed unavailable:',key,type(exc).__name__)
            before=old.get(key)
            if before:
                keep=[i for i in before['items'] if now-timedelta(days=7)<=datetime.fromisoformat(i['published'])<=now]
                if keep:result[key]={'checked':before['checked'],'items':keep}
    validate_press(result,now.date())
    return result


def validate(data,day):
    validate_press(data.get('newsroom',{}),day)
    if data['schema']!=1 or not 0<len(data['checks'])<=90:raise ValueError('unsupported link index')
    for check in data['checks']:
        if datetime.fromisoformat(check['at']).astimezone(JM).date()>day or not set(check['sources'])<=set(PRESS)|{'The Gleaner'}:
            raise ValueError('unexpected check')
    seen=set()
    for key in ('letters','reports'):
        if len(data[key])>2400:raise ValueError('too many links')
        for row in data[key]:
            fields={'source','date','topics'}
            if key=='reports':
                if 'published' in row:
                    fields.add('published')
                    t=datetime.fromisoformat(row['published'])
                    if t.tzinfo is None or t.astimezone(JM).date().isoformat()!=row['date']:raise ValueError('bad publication date')
                if 'headline' in row:
                    fields.add('headline')
                    if not 2<=len(row['headline'])<=180 or re.search(r'[<>]',row['headline']):raise ValueError('bad link title')
            if key=='letters':
                fields.add('tone')
                if row['tone'] not in ('hope','pressure','other','mixed'):raise ValueError('bad tone')
            if set(row)!=fields or not valid(row['source'],key[:-1]) or row['source'] in seen:raise ValueError('bad link')
            seen.add(row['source'])
            if not row['topics'] or not set(row['topics'])<=set(BEATS) or len(row['topics'])>2:raise ValueError('bad tags')
            if date.fromisoformat(row['date'])>day:raise ValueError('future link')

def update(now,old,manual):
    if old:validate(old,now.date())
    def keep(d):return (now.date()-date.fromisoformat(d)).days<90
    prior={key:{r['source']:r for r in old.get(key,[]) if keep(r['date']) and r['source'] not in manual} for key in ('letters','reports')}
    sources=[]
    new=0
    for label in [*PRESS,'The Gleaner']:
        key='letters' if label=='The Gleaner' else 'reports'
        try:
            rows=letters(now,prior[key]) if key=='letters' else reports(label,now)
        except Exception as e:
            print('Unavailable:',label,type(e).__name__)
            continue
        if not rows:continue
        sources.append(label)
        for r in rows:
            if r['source'] in manual:continue
            if r['source'] in prior[key]:
                if key=='reports':prior[key][r['source']]=r
                continue
            prior[key][r['source']]=r
            new+=1
    press=news_desk(now,old.get('newsroom',{}))
    if not sources:
        # A press refresh must never masquerade as a fresh poll or reader check.
        if old and press!=old.get('newsroom',{}):return {**old,'newsroom':press}
        raise ValueError('No recent sources. Keeping the previous file.')
    check={'at':now.replace(microsecond=0).isoformat(),'sources':sources,'added':new}
    checks=[check]+[r for r in old.get('checks',[]) if keep(r['at'][:10]) and r['at'][:10]!=check['at'][:10]]
    data={'schema':1,'checks':checks,'newsroom':press}
    for key,items in prior.items():
        data[key]=sorted(items.values(),key=lambda r:r.get('published',r['date']),reverse=True)[:2400]
    validate(data,now.date())
    return data

def main():
    import comedy
    now=datetime.now(JM)
    old=json.loads(TARGET.read_text('utf-8')) if TARGET.exists() else {}
    manual=json.loads(EDITORIAL.read_text('utf-8'))
    if '--fresh' in sys.argv:
        check=old.get('checks',[{}])[0]
        stamp=datetime.fromisoformat(check['at']) if check.get('at') else None
        return sys.exit(0 if stamp and now-timedelta(hours=6)<stamp<=now and len(check['sources'])==3 else 1)
    if '--check' in sys.argv:
        validate(old,now.date())
        comedy.validate(old.get('comedy'),now.date())
        print('Schema OK',len(old['reports']),'reports,',len(old['letters']),'letters')
        return
    existing={r['source'] for r in manual['voices']}
    data=update(now,old,existing)
    # Same published snapshot, separate source checks. Retry missed channels only.
    try:
        data['comedy']=comedy.refresh(now,old.get('comedy'),get)
    except Exception as exc:
        print('Comedy check skipped:',type(exc).__name__)
        if old.get('comedy'):
            data['comedy']=old['comedy']
    print(data['checks'][0],len(data['reports']),'reports,',len(data['letters']),'letters')
    tmp=TARGET.with_suffix('.tmp')
    tmp.write_text(json.dumps(data,ensure_ascii=False,indent=1,allow_nan=False)+'\n',encoding='utf-8',newline='\n')
    tmp.replace(TARGET)

if __name__=='__main__':main()
