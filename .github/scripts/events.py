"""Read public RSS and iCalendar listings. Retain event facts and links only.
Use --check offline. --fresh skips a retry after both feeds succeeded today.
"""
from datetime import date, datetime, timedelta, timezone
from hashlib import sha256
from html import unescape
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
import json
import re
import sys
import xml.etree.ElementTree as ET

OUT = Path(__file__).resolve().parents[2]/'assets/events-daily.json'
JM = timezone(timedelta(hours=-5))
FEEDS = {'jtb':'https://www.visitjamaica.com/event/rss/',
         'ts':'https://touchstonelink.com/events/list/?ical=1'}
# Venue hints are editorial, from the Visit Jamaica calendar for this edition.
# Do not carry them into another year when a calendar URL is reused.
VENUES = {
    ('1452','2027-02-11'):('Bull Bay','Confirm the festival entrance'),
    ('1114','2027-02-14'):('Sandy Bay','Chukka Polo Field'),
    ('1298','2027-02-26'):('Kingston','Palm Drive, Hope Gardens'),
    ('1397','2027-03-09'):('Kingston','Multiple venues'),
    ('1447','2027-03-26'):('Portland','Check the meeting point'),
    ('1210','2027-03-31'):('Multiple locations','Check the programme'),
    ('1272','2027-04-15'):('Kingston','National Arena & National Indoor Sports Centre'),
    ('7','2027-05-21'):('Treasure Beach','Check the festival programme'),
    ('1275','2027-05-28'):('Kingston','Constant Spring Golf Club'),
}
# Combined ticket bundles for outings already covered individually.
BUNDLES = {'seychella-beach-society-x-winter-garden','kamp-fyah-fyah-and-chill','kamp-fyah-ultimate-fyah-experience'}
TOWNS = ('Kingston','Montego Bay','Ocho Rios','Negril','Port Antonio','Port Maria','Portmore',
         'Mandeville','Treasure Beach','Falmouth','Spanish Town','Sandy Bay','Boscobel','Epworth',
         'Big Bridge','St. Ann','St. James','St. Catherine','St. Mary','Hanover','Trelawny',
         'Westmoreland','Portland','Manchester','St. Andrew','St. Thomas','St. Elizabeth','Clarendon')
KINDS = ['Music','Family','Stage','Outdoors','Art & film','Sport','Parties','Food & drink','Expos','More']
def clean(text,limit):
    value=' '.join(unescape(text or '').split())
    if not value or len(value)>limit or re.search(r'[<>\x00-\x1f\u202a-\u202e\u2066-\u2069]',value):
        raise ValueError('invalid field')
    return value

def event_link(url,src):
    u=urlsplit(url)
    if (u.scheme!='https' or u.netloc!=urlsplit(FEEDS[src]).netloc or u.query or u.fragment
        or not re.fullmatch(r"/event/[\w%()&.,'~+-]+/(?:[0-9]+/)?",u.path) or '..' in u.path):
        raise ValueError('invalid event link')
    return url

def classify(title,tags):
    s=title.lower()
    if re.search(r'zoo lights|kite|kids|children',s):return 'Family'
    if re.search('brunch|food fest|tasting|culinary|restaurant',s):return 'Food & drink'
    if re.search(r'\bpolo\b|marathon|cricket|football|\b10k\b|\b5k\b',s):return 'Sport'
    if re.search(r'poetry|literary|gallery|film|book launch|museum|art walk',s):return 'Art & film'
    if re.search('theatre|comedy|musical production|stage play',s):return 'Stage'
    if re.search(r'concert|reggae|\bmusic\b|vinyl|kamp fyah|jazz|dancehall|orchestra',s):return 'Music'
    if re.search(r'\bcamp\b|hike|nature|trail',s):return 'Outdoors'
    if re.search('carnival|jouvert|j’ouvert|bash|party|all white|golden hour|climax 2027|^blanc:',s):return 'Parties'
    for key,kind in [('sport','Sport'),('business','Expos'),('music','Music'),('family','Family'),
                     ('parties','Parties'),('fete','Parties'),('arts & culture','Art & film')]:
        if key in tags.lower():return kind
    return 'More'

def record(src,uid,url,title,tags,start,end,town='',venue='',time='',until=''):
    if end<start or (end-start).days>180 or (end==start and time and until and until<=time):
        raise ValueError('duration')
    title=clean(title,145)
    if title.isupper():
        title=re.sub(r'\b(Dj|Nye|Vrca|Jcdc)\b',lambda m:m[0].upper(),title.title())
        title=re.sub(r"(['’])S\b",r"\1s",title)
        title=re.sub(r'(?<=\d)(Th|Nd|St|Rd)\b',lambda m:m[1].lower(),title)
        title=re.sub(r' (?i:and|at|of|the|in) ',lambda m:m[0].lower(),title)
    return {'id':src+'-'+sha256(uid.encode()).hexdigest()[:20],'url':event_link(url,src),
            'title':title,'kind':classify(title,tags),'town':town or 'Check location',
            'venue':venue or 'Confirm venue with organiser','start':start.isoformat(),
            'end':end.isoformat(),'time':time,'until':until}

def jtb(item,withdrawn):
    # Date prefix in the calendar description. pubDate is not a show time.
    s=' '.join(re.sub('<[^>]*>',' ',unescape(item.findtext('description') or '')).split())
    m=re.match(r'^(\d{1,2}/\d{1,2}/\d{4})(?:\s+to\s+(\d{1,2}/\d{1,2}/\d{4}))?\s+-',s)
    if not m:raise ValueError('missing calendar dates')
    start,end=(datetime.strptime(v,'%m/%d/%Y').date() for v in [m[1],m[2] or m[1]])
    url=event_link(item.findtext('link') or '','jtb')
    num=url.strip('/').split('/')[-1]
    if not num.isdigit():raise ValueError('expected JTB event ID')
    title=item.findtext('title') or ''
    if re.search(r'\b(cancelled|canceled|postponed)\b',title,re.I):
        withdrawn.add(url)
        return
    tags=' '.join(unescape(n.text or '') for n in item.findall('category'))
    return record('jtb',num+'-'+str(start.year),url,title,tags,start,end,*VENUES.get((num,start.isoformat()),()))

def when(prop):
    key,val=prop
    if key.endswith(';VALUE=DATE'):
        return datetime.strptime(val,'%Y%m%d').date(),''
    if key.endswith(';TZID=America/Jamaica'):
        dt=datetime.strptime(val,'%Y%m%dT%H%M%S').replace(tzinfo=JM)
    elif ';' not in key and val.endswith('Z'):
        dt=datetime.strptime(val,'%Y%m%dT%H%M%SZ').replace(tzinfo=timezone.utc).astimezone(JM)
    else:raise ValueError('unverified timezone')
    return dt.date(),dt.strftime('%H:%M')

def touch(block,withdrawn):
    fields={}
    for line in block.splitlines():
        key,sep,value=line.partition(':')
        if sep:fields[key.split(';')[0]]=(key,value)
    def get(name):
        return re.sub(r'\\([nN,;\\])',lambda m:' ' if m[1].lower()=='n' else m[1],fields.get(name,('',''))[1])
    url=event_link(get('URL'),'ts')
    title=get('SUMMARY')
    if get('STATUS').upper()=='CANCELLED' or re.search(r'\b(cancelled|canceled|postponed)\b',title,re.I):
        withdrawn.add(url)
        return
    if 'RRULE' in fields or get('STATUS').upper() not in ('','CONFIRMED'):return
    if re.search(r'\b(ticket package|combo pass)\b',title,re.I):return
    slug=url.split('/')[4]
    if slug in BUNDLES:return
    start,time=when(fields['DTSTART'])
    end,until=when(fields['DTEND']) if 'DTEND' in fields else (start,'')
    if 'DTEND' in fields and bool(time)!=bool(until):raise ValueError('mixed dates')
    if 'DTEND' in fields and not until:end-=timedelta(days=1)
    place=clean(get('LOCATION'),180)
    if not re.search(r'(?:^|,\s*)Jamaica\.?$',place,re.I):raise ValueError('unverified country')
    place=re.sub(r',?\s*Jamaica\.?$','',place,flags=re.I)
    town=next((v for v in TOWNS if re.search(r'(?:^|,\s*)'+re.escape(v).replace(r'\.',r'\.?')+r'(?:\s+\d+)?(?:,|$)',place,re.I)), '')
    uid=clean(get('UID'),220)
    # The publisher appends Unix timestamps to stable event numbers.
    uid=re.sub(r'^(\d+)-\d{9,}-\d{9,}@touchstonelink\.com$',r'\1',uid)
    return record('ts',uid,url,title,get('CATEGORIES'),start,end,town,place,time,until)

def parse(src,body,today):
    if src=='jtb':
        if re.search(r'<!ENTITY|<!DOCTYPE',body,re.I):raise ValueError('unsupported XML')
        items=ET.fromstring(body).findall('./channel/item')
    else:
        s=re.sub(r'\r?\n[ \t]','',body)
        if 'METHOD:CANCEL' in s or 'END:VCALENDAR' not in s:raise ValueError('incomplete calendar')
        items=re.findall(r'BEGIN:VEVENT\r?\n(.*?)\r?\nEND:VEVENT',s,re.S)
    if not 0<len(items)<=1000:raise ValueError('unexpected calendar size')
    rows={};skipped=0;withdrawn=set()
    for item in items:
        try:
            row=(jtb if src=='jtb' else touch)(item,withdrawn)
            if not row:continue
            if today.isoformat()<=row['end'] and row['start']<=(today+timedelta(days=366)).isoformat():
                key=row['id']
                if key in rows and rows[key]!=row:raise ValueError('duplicate ID')
                rows[key]=row
        except (KeyError,ValueError,OverflowError):skipped+=1
    if not rows and not withdrawn:raise ValueError('no usable upcoming dates')
    return [r for r in rows.values() if r['url'] not in withdrawn],skipped,sorted(withdrawn)

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,*args):return None

def fetch(src):
    req=Request(FEEDS[src],headers={'User-Agent':'JamaicaPulseEvents/1.0 (https://learnjamaica.com/events.html)'})
    with build_opener(NoRedirect()).open(req,timeout=23) as r:
        if r.status!=200:raise ValueError('bad status')
        data=r.read(3000001)
        if len(data)>3000000:raise ValueError('oversized feed')
        return data.decode('utf-8-sig')

def update(old,now,reader=fetch):
    today=now.date()
    stamp=now.isoformat(timespec='seconds')
    result={'schema':1,'attempt':stamp,'sources':{}}
    for src in FEEDS:
        previous=old.get('sources',{}).get(src,{})
        success=previous.get('checked')
        try:
            rows,skipped,withdrawn=parse(src,reader(src),today)
            success=stamp
            state='partial' if skipped else 'ok'
        except (OSError,ValueError,ET.ParseError,UnicodeError) as err:
            print(src,'unavailable',type(err).__name__)
            rows=[];skipped=0;state='unavailable';withdrawn=previous.get('withdrawn',[])
        current={r['id']:r for r in rows}
        for before in previous.get('items',[]):
            # Preserve a short saved/past record. Absence does not prove cancellation.
            if before['id'] in current:continue
            end=date.fromisoformat(before['end'])
            age=(today-datetime.fromisoformat(before['seen']).date()).days
            if (end<today and age<=30) or (end>=today and age<=14):
                current[before['id']]=before
        for row in rows:row['seen']=stamp
        result['sources'][src]={'state':state,'checked':success,'skipped':skipped,'withdrawn':withdrawn,
            'items':sorted(current.values(),key=lambda r:(r['start'],r['time'],r['id']))}
    validate(result)
    return result

def validate(data):
    if data.get('schema')!=1 or set(data['sources'])!=set(FEEDS):raise ValueError('bad schema')
    when=datetime.fromisoformat(data['attempt'])
    if when.utcoffset()!=JM.utcoffset(None):raise ValueError('bad snapshot offset')
    for src,part in data['sources'].items():
        if part['state'] not in ('ok','partial','unavailable'):raise ValueError('bad status')
        for url in part.get('withdrawn',[]):event_link(url,src)
        if part['state']!='unavailable' and (not part['checked'] or not (part['items'] or part.get('withdrawn'))):raise ValueError('no successful check')
        if not part['checked'] and part['items']:raise ValueError('undated')
        if part['checked'] and datetime.fromisoformat(part['checked'])>when:raise ValueError('future check')
        ids=set()
        for row in part['items']:
            if set(row)!=set('id url title kind town venue start end time until seen'.split()):raise ValueError('wrong fields')
            if not re.fullmatch(src+'-[0-9a-f]{20}',row['id']) or row['id'] in ids:raise ValueError('bad id')
            ids.add(row['id'])
            event_link(row['url'],src)
            if row['kind'] not in KINDS:raise ValueError('bad type')
            for k in ['title','town','venue']:clean(row[k],180)
            for k in ['time','until']:
                if row[k]:datetime.strptime(row[k],'%H:%M')
            if datetime.fromisoformat(row['seen'])>when or date.fromisoformat(row['end'])<date.fromisoformat(row['start']):raise ValueError('invalid dates')

def fresh(data,now):
    return all(p['state']=='ok' and datetime.fromisoformat(p['checked']).date()==now.date()
               for p in data['sources'].values())

if __name__=='__main__':
    now=datetime.now(JM)
    old=json.loads(OUT.read_text('utf8')) if OUT.exists() else {}
    if old:validate(old)
    if '--fresh' in sys.argv:sys.exit(0 if old and fresh(old,now) else 1)
    if '--check' in sys.argv:validate(old);sys.exit(0)
    data=update(old,now)
    for src,p in data['sources'].items():
        print(src,p['state'],sum(i['seen']==data['attempt'] for i in p['items']),'dated records seen today,',p['skipped'],'invalid.')
    temp=OUT.with_suffix('.tmp')
    temp.write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n',encoding='utf8',newline='\n')
    temp.replace(OUT)
