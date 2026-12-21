"""One daily snapshot of the public YouTube Atom feeds linked from Laugh a Little.

Only fixed channel IDs and public video metadata are considered. No user profiles,
comments, descriptions, video downloads, polling signals or inferred sentiment.
"""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from xml.etree import ElementTree
import re

JM = timezone(timedelta(hours=-5))
CHANNELS = {
    "UCsZvLkqj3-l-iRwmsQNSQBA": "Quite Perry",
    "UC3xuyVf6tPuaszvHCcpEOXw": "TheDuttyBerryShow",
    "UCjuGOuxnZypdD78ehvklu3w": "Ity and Fancy Cat",
    "UCcEgdGHeC_lvt58udVDkLWA": "kevin2wokrayzee",
    "UCwwCs4V44QJGddme_sEdQSg": "Kyng Tavii",
    "UClt53a-H3fPPCnTst-BmPKw": "RushCam",
    "UCOaUYGqKlgF0OapOYiMBbgQ": "Dextazlab",
    "UC7_99Wc7YeVbNrPmc-nXKTg": "Yaadman Etan",
    "UCtcLyQSf5BaF-aoKbJAEghA": "Julie Mango",
    "UCFMnXt6LhVUtg3Puj3D1-1w": "White Yardie",
    "UCSgZkoV1VqYpYYD7GflXDng": "J nel Comedy",
    "UC-VxjDKBDlJiXS7h4in_Ufw": "Andrew Trabass",
    "UCWO8yN1XabJGuPDPjzwnhNw": "Prince Pine",
    "UCMpCpDUol6UTMgJXaJUdN-w": "Dale Elliott TV",
    "UCFXCJSGjoTqU_Zr2Bu9DiOA": "Prince Guava"
}
WINDOW = timedelta(days=30)
ID = re.compile(r"[A-Za-z0-9_-]{11}")
BASE = 'https://www.youtube.com/feeds/videos.xml?channel_id='


def stamp(iso):
    dt = datetime.fromisoformat(iso.replace('Z', '+00:00'))
    if dt.tzinfo is None:
        raise ValueError('missing time zone')
    return dt.astimezone(JM)


def metric(entry, tag, key):
    node = entry.find('.//{*}' + tag)
    raw = node.get(key, '') if node is not None else ''
    return int(raw) if re.fullmatch(r'[0-9]{1,14}', raw) else None


def read_channel(raw, channel, now):
    if not raw or len(raw) > 3500000 or re.search(rb'<!ENTITY|<!DOCTYPE', raw, re.I):
        raise ValueError('invalid feed')
    doc = ElementTree.fromstring(raw)
    author = 'https://www.youtube.com/channel/' + channel
    if doc.findtext('{*}author/{*}uri') != author:
        raise ValueError('unexpected channel')
    entries = doc.findall('{*}entry')
    if not entries:
        raise ValueError('empty feed')
    valid = 0
    clean = {}
    for entry in entries[:15]:
        if (entry.findtext('{*}channelId') != channel or
                entry.findtext('{*}author/{*}uri') != author):
            continue
        video = entry.findtext('{*}videoId') or ''
        if not ID.fullmatch(video):
            continue
        try:
            when = stamp(entry.findtext('{*}published') or '')
        except ValueError:
            continue
        if when > now:
            continue
        valid += 1
        if when <= now - WINDOW:
            continue
        views = metric(entry, 'statistics', 'views')
        ratings = metric(entry, 'starRating', 'count')
        if views is None and ratings is None:
            continue
        title = ' '.join((entry.findtext('{*}title') or '').split())
        # Preserve the source link, omit unsafe text and explicit headline language.
        if (len(title) > 170 or re.search(r'[<>\u202a-\u202e\u2066-\u2069]|\b(?:fuck\w*|shit\w*|porn\w*|vagina|asshole|penis|nigg\w*)\b',title,re.I)):
            title = ''
        clean[video] = dict(id=video, published=when.isoformat(timespec='seconds'),
                            views=views, ratings=ratings, title=title)
    if not valid:
        raise ValueError('no verifiable entries')
    return list(clean.values())


def validate(desk, day):
    if not desk:
        return
    if set(desk) != {'day','checked','channels'} or set(desk['channels']) != set(CHANNELS):
        raise ValueError('comedy catalogue mismatch')
    checked = stamp(desk['checked'])
    if checked.date().isoformat() != desk['day'] or checked.date() > day:
        raise ValueError('bad comedy date')
    seen = set()
    for row in desk['channels'].values():
        if row is None:
            continue
        if set(row) != {'at','items'} or len(row['items']) > 15:
            raise ValueError('bad channel result')
        at = stamp(row['at'])
        if at > checked or at.date() != checked.date():
            raise ValueError('bad channel date')
        for item in row['items']:
            if set(item) != {'id','published','title','views','ratings'}:
                raise ValueError('bad comedy fields')
            if item['id'] in seen or not ID.fullmatch(item['id']):
                raise ValueError('bad video id')
            seen.add(item['id'])
            if not at - WINDOW < stamp(item['published']) <= at:
                raise ValueError('out of window')
            if len(item['title']) > 170 or re.search('[<>]',item['title']):
                raise ValueError('bad video title')
            for number in (item['views'], item['ratings']):
                if number is not None and (type(number) is not int or not 0 <= number < 10**14):
                    raise ValueError('bad count')


def refresh(now, prior, get):
    now = now.astimezone(JM).replace(microsecond=0)
    today = now.date().isoformat()
    stamp_now = now.isoformat()
    same_day = (prior or {}).get('day') == today
    current = prior['channels'] if same_day else {}
    pending = [c for c in CHANNELS if current.get(c) is None]
    if not pending:
        return prior
    def update(channel):
        try:
            return {'at':stamp_now, 'items':read_channel(get(BASE+channel),channel,now)}
        except Exception as exc:
            print('Comedy feed unavailable', CHANNELS[channel], type(exc).__name__)
            return None
    with ThreadPoolExecutor(max_workers=3) as pool:
        results = dict(zip(pending, pool.map(update, pending)))
    if not any(results.values()) and prior:
        # The previous timestamp stays intact on a total outage.
        return prior
    rows = {c: results.get(c,current.get(c)) for c in CHANNELS}
    desk = dict(day=today, checked=stamp_now, channels=rows)
    validate(desk,now.date())
    print('Comedy feeds checked',sum(x is not None for x in rows.values()),'of',len(rows))
    return desk
