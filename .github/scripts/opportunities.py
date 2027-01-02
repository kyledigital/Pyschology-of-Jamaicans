"""Recheck public applications and guidance. No visitor queries or application forms."""
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone
from hashlib import sha256
import html
import json
from pathlib import Path
import re
import sys
import time
from urllib.parse import urlsplit
from urllib.request import Request, HTTPRedirectHandler, build_opener
from urllib.error import URLError, HTTPError

import employers
import training

ROOT = Path(__file__).resolve().parents[2]
FILE = ROOT / "assets/opportunities-daily.json"
JM = timezone(timedelta(hours=-5))
PARISHES = set("Clarendon|Hanover|Kingston|Manchester|Portland|St Andrew|St Ann|St Catherine|St Elizabeth|St James|St Mary|St Thomas|Trelawny|Westmoreland".split("|"))
PDF = "https://www.mof.gov.jm/wp-content/uploads/China-Scholarships-Advertisement-2027-2028.pdf"
# A human reviewed the call, its eligibility notes and the deadline. A replaced
# document requires another review, even if the filename remains the same.
PDF_DIGEST = "b03cb3ed82425e6f7c249662de38a327afe787fc5100ed514d403564f44388e0"
CALLS = {
    "china": ("Ministry of Finance and the Public Service", "https://www.mof.gov.jm/scholarships/",
              "Study in China · 2027/28 scholarships", "2027-01-29"),
    "utech": ("UTech, Jamaica", "https://www.utech.edu.jm/admissions/prospective-students/prospective-undergraduate-students/",
              "Undergraduate study · August 2027", "2027-03-31"),
}
GUIDES = {
    "nht": ("NHT refunds", "https://nht.gov.jm/refunds"),
    "jadep": ("NHF · JADEP", "https://www.nhf.org.jm/jadep-programme/"),
    "heart": ("HEART/NSTA office phones", "https://www.heart-nsta.org/contact/"),
}
# Keep the Knox parser tested but don't enable it until the origin can be reached.
COLLEGES = {k:v for k,v in training.TRAINING.items() if k != 'kcc'}
SOURCES = {**COLLEGES, **employers.EMPLOYERS, **GUIDES, **{k:v[:2] for k,v in CALLS.items()}}
HOSTS = {urlsplit(u).hostname for _,u in SOURCES.values()}


class SameSite(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if (urlsplit(newurl).netloc != urlsplit(req.full_url).netloc or
                not newurl.startswith("https://")):
            raise ValueError("Unexpected redirect")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch(url, binary=False):
    parts = urlsplit(url)
    if parts.scheme != "https" or parts.netloc not in HOSTS:
        raise ValueError("Unexpected source")
    req = Request(url, headers={"User-Agent":"LearnJamaica/1.0 (+https://learnjamaica.com/)"})
    for attempt in range(2):
        try:
            with build_opener(SameSite).open(req, timeout=28) as response:
                content = response.read(2_000_001)
                if response.status != 200 or not 0 < len(content) <= 2_000_000:
                    raise ValueError("Incomplete response")
                return content if binary else content.decode('utf-8-sig')
        except (URLError, OSError) as exc:
            if attempt or (isinstance(exc, HTTPError) and exc.code < 500):
                raise
            time.sleep(2)


def visible(raw):
    clean = re.sub(r'(?si)<(script|style)\b.*?</\1>', ' ', raw)
    return " ".join(html.unescape(re.sub(r'<[^>]+>', ' ', clean)).split()).lower()


def verify_guide(key, text):
    if key == "heart":
        guide = (ROOT / "assets/opportunity-guide.js").read_text("utf8")
        block = guide.split("const heartOffices={")[1].split("};")[0]
        numbers = re.findall(r"876-\d{3}-\d{4}", block)
        listed = {re.sub(r"\D", "", s) for s in re.findall(r"876[\s.-]*\d{3}[\s.-]*\d{4}", text)}
        return len(numbers) == 14 and all(n.replace("-", "") in listed for n in numbers)
    if key == "nht":
        return ("now refunding from: 2019" in text and
                "2019 or earlier open january 1, 2027" in text and "nht online" in text)
    return (key == "jadep" and "60 years and over" in text and
            "10 chronic illnesses" in text and "fee to the pharmacy for dispensing" in text)


def calls(key, today):
    _, url, title, deadline = CALLS[key]
    # An unspecified cutoff might be early in the day. Retire on the deadline.
    if today.isoformat() >= deadline:
        return []
    raw = fetch(url)
    text = visible(raw)
    if key == "china":
        if ("chinese government scholarships 2027/2028 applications are invited" not in text
                or urlsplit(PDF).path not in raw or sha256(fetch(PDF, True)).hexdigest() != PDF_DIGEST):
            raise ValueError("Check scholarship or deadline")
    elif ("academic year beginning august 2027/2028 is now open" not in text
          or "march 31, 2027 for regular applications" not in text):
        raise ValueError("Check admission window")
    if re.search(r'applications? (?:are |is |have |has )?(?:now )?(?:closed|suspended|withdrawn)', text):
        raise ValueError("Review closure notice")
    return [dict(title=title, deadline=deadline, url=PDF if key == 'china' else url)]


def kind(key):
    if key in training.TRAINING:
        return "course"
    if key in employers.EMPLOYERS:
        return "job"
    return "call" if key in CALLS else "guide"


def validate(key, entry, today):
    provider, url = SOURCES[key]
    if entry.get("provider") != provider or entry.get("kind") != kind(key):
        raise ValueError("Unknown source")
    if entry.get('issue') is True:
        if entry.get('items') != [] or 'checked' in entry:
            raise ValueError("Failed checks cannot confirm items")
        return
    if entry['checked'] != today.isoformat() or len(entry['items']) > 1200:
        raise ValueError("Invalid source check")
    seen = set()
    for item in entry['items']:
        required = {'course': {'title','place','parish','format','start','deadline','url'},
                    'job': {'title','place','parish','format','url'},
                    'call': {'title','deadline','url'}}[kind(key)]
        if key in employers.EMPLOYERS and 'expires' in item:
            required.add('expires')
        if set(item) != required or any(not isinstance(v,str) or len(v)>280 or re.search(r'[<>\x00-\x1f]', v)
                                        or (not v.strip() and k!='parish') for k,v in item.items()):
            raise ValueError("Invalid fields")
        if key in employers.EMPLOYERS:
            company = urlsplit(url).path.split('/')[3]
            if not re.fullmatch(r'https://jobs\.smartrecruiters\.com/'+re.escape(company)+r'/\d+[-\w]*',item["url"]):
                raise ValueError("Invalid employer URL")
        elif item["url"] != (PDF if key == 'china' else url):
            raise ValueError("Wrong destination")
        if 'parish' in item and item['parish'] not in PARISHES and not (
                kind(key) == "course" and not item["parish"] and 'online' in item["place"].lower()):
            raise ValueError("Unknown parish")
        if any(date.fromisoformat(item[k] + ("-01" if k == "start" and len(item[k]) == 7 else "")) <= today for k in ('start','deadline','expires') if k in item):
            raise ValueError("Expired")
        identifier = json.dumps(item, sort_keys=True)
        if identifier in seen:
            raise ValueError("Duplicate")
        seen.add(identifier)


def check_source(key, today):
    provider, url = SOURCES[key]
    base = dict(provider=provider, kind=kind(key))
    try:
        if key in training.TRAINING:
            rows = [dict(row, url=url) for row in training.parse(key, fetch(url), today)
                    if row["deadline"] > today.isoformat() and row["start"] > today.isoformat()]
        elif key in employers.EMPLOYERS:
            rows = employers.load(key, fetch, today)
        elif key in CALLS:
            rows = calls(key, today)
        else:
            if not verify_guide(key, visible(fetch(url))):
                raise ValueError("Guidance changed")
            rows = []
        result = dict(**base, checked=today.isoformat(), items=rows)
        validate(key, result, today)
        print(key, "OK", len(rows))
        return result
    except Exception as exc:
        print(key, "check required:", type(exc).__name__, getattr(exc, 'code', ''))
        return dict(**base, issue=True, items=[])


def validate_snapshot(data):
    day = date.fromisoformat(data['day'])
    if data['version'] != 1 or set(data['sources']) != set(SOURCES):
        raise ValueError("Source inventory changed")
    for key, entry in data['sources'].items():
        validate(key, entry, day)


def collect(today, previous=None):
    # The second scheduled pass requests only sources still missing today.
    # Never roll a successful date forward or recycle a previous day's listings.
    known = {}
    if previous and previous.get("day") == today.isoformat() and previous.get("version") == 1:
        for key, entry in previous["sources"].items():
            if key in SOURCES and not entry.get("issue"):
                try:
                    validate(key, entry, today)
                    known[key] = entry
                except (KeyError, TypeError, ValueError):
                    pass
    todo = [k for k in SOURCES if k not in known]
    with ThreadPoolExecutor(max_workers=4) as pool:
        known.update(zip(todo, pool.map(lambda k: check_source(k, today), todo)))
    return {k:known[k] for k in SOURCES}


def main():
    today = datetime.now(JM).date()
    if sys.argv[1:] and sys.argv[1] != "--scheduled":
        data = json.loads(FILE.read_text("utf8"))
        validate_snapshot(data)
        if sys.argv[1] == "--check":
            return 0
        return int(data['day'] != today.isoformat() or any(s.get('issue') for s in data['sources'].values()))
    previous = json.loads(FILE.read_text("utf8")) if "--scheduled" in sys.argv and FILE.exists() else None
    checked = collect(today, previous)
    data = dict(version=1, day=today.isoformat(), sources=checked)
    validate_snapshot(data)
    if all(s.get("issue") for s in checked.values()):
        raise RuntimeError("No successful checks. Previous snapshot will age out.")
    raw = json.dumps(data, ensure_ascii=False, indent=1) + "\n"
    if len(raw.encode("utf8")) > 900_000:
        raise ValueError("Review feed size")
    FILE.write_text(raw, encoding="utf8", newline="\n")
    return 2 if any(s.get('issue') for s in checked.values()) else 0


if __name__ == "__main__":
    sys.exit(main())
