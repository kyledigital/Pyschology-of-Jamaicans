"""Daily public tourism check. Keep the last sound report if a source is unavailable."""
import calendar
import concurrent.futures
import html
import json
import re
import sys
import time
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET

FILE = Path(__file__).resolve().parents[2] / "assets/tourism-daily.json"
JM = timezone(timedelta(hours=-5))
BOARD = "https://www.jtbonline.org/report-and-statistics/monthly-summary/"
JIS = "https://jis.gov.jm/"
FEED = JIS + "category/tourism/feed/"
FINANCE = JIS + "category/finance/feed/"
# The starting reports predate the ten stories in the live category feed.
NOV = JIS + "hotel-room-stock-reaches-84-2-per-cent-recovery-post-hurricane-melissa/"
AUG = JIS + "jamaica-welcomes-2-34-million-visitors-earns-us2-5-billion-despite-challenges/"
MARCH = JIS + "economy-contracts-5-9-per-cent-in-march-2026-quarter/"
MONTHS = tuple(calendar.month_name)[1:]
MONTH = "|".join(MONTHS)
PACKAGE = r"https://www\.jtbonline\.org/download/summary-[a-z0-9-]{5,115}/\?wpdmdl=\d{3,8}"
ARTICLE = r"https://jis\.gov\.jm/[a-z0-9-]{3,180}/"


def ensure(ok, message):
    if not ok:
        raise ValueError(message)


class Direct(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def read(url):
    ensure(url in (FEED, FINANCE, BOARD) or re.fullmatch(PACKAGE, url) or
           re.fullmatch(ARTICLE, url), "Unexpected source address")
    for attempt in range(2):
        try:
            req = Request(url, headers={"User-Agent": "LearnJamaica/1.0 (+https://learnjamaica.com/tourism.html)"})
            with build_opener(Direct).open(req, timeout=36) as response:
                b = response.read(5_000_001)
                ensure(70 < len(b) <= 5_000_000, "Unexpected document size")
                return b
        except OSError:
            if attempt:
                raise
            time.sleep(2)


def compact(s):
    return " ".join(html.unescape(re.sub(r"<[^>]*>", " ", s)).replace("−", "-").split())


def publication(s):
    return datetime.strptime(compact(s), "%B %d, %Y").date().isoformat()


def catalogue(source, today):
    reports = {}
    for tr in re.findall(r"<tr\b[^>]*>(.*?)</tr>", source, re.I | re.S):
        label = re.search(r'package-title[^>]*>\s*Summary[ -]+of[ -]+(' + MONTH +
                          r')[ -]+(20\d\d)[ -]+Visitor[ -]+Arrivals', tr, re.I)
        if not label:
            continue
        year, month = int(label[2]), MONTHS.index(label[1].title()) + 1
        if year < today.year - 2:
            continue
        published = re.search(r'__dt_update_date\s*["\']>([^<]+)<', tr)
        url = re.search(r'data-downloadurl=["\']([^"\'&]+)', tr)
        ensure(published and url and re.fullmatch(PACKAGE, url[1]), "Missing monthly summary link")
        d = publication(published[1])
        end = date(year, month, calendar.monthrange(year, month)[1])
        ensure(end.isoformat() <= d <= today.isoformat(), "Inconsistent release date")
        info = dict(year=year, through=month, published=d, url=url[1])
        if (year, month) not in reports or d > reports[(year, month)]["published"]:
            reports[(year, month)] = info
    ensure(reports, "No dated releases found")
    return reports


def check_table(table):
    ensure(re.fullmatch(PACKAGE, table["url"]), "Bad board URL")
    y, m = table["year"], table["through"]
    ensure(1 <= m <= 12 and len(table["months"]) == m, "Missing month")
    ensure(date(y, m, calendar.monthrange(y, m)[1]) <= date.fromisoformat(table["published"]),
           "Table predates its final month")
    for row in table["months"]:
        ensure(len(row) == 4 and all(type(v) is int and 0 <= v <= 1_000_000 for v in row)
               and min(row[:2]) > 0, "Bad overnight or cruise count")


def parse_table(info, raw):
    # Page one has paired years for overnight, cruise and total. Some editions
    # include an extra historical column or rate. Check all three printed totals.
    s = compact(raw)
    y, n = info["year"], info["through"]
    head = re.sub(r"\b20\d{2}/\d{2}\b","",s.partition("January")[0])
    ensure("VISITOR ARRIVALS" in head.upper() and "Stopover" in head and "Cruise" in head
           and len(re.findall(r"\b"+str(y-1)+r"\s+"+str(y)+r"\b", head)) == 3,
           "Unexpected table headings or years")
    def numbers(line):
        tokens = re.sub(r"[+-]?\d+(?:\.\d+)?%", " ", line).split()
        values = [int(t.replace(",", "")) for t in tokens]
        if len(values) == 7:
            del values[4]  # January 2026 includes an older total column.
        ensure(len(values) == 6, "Unrecognised columns")
        a, b, c, d, old, new = values
        ensure(a + c == old and b + d == new, "Printed visitor total mismatch")
        return values[:4]
    rows = []
    for name in MONTHS[:n]:
        # Percent changes are used as column boundaries, never as visitor counts.
        match = re.search(r"\b" + name + r"\s+([\d,.%+\s-]+)", s)
        ensure(match, "Missing row " + name)
        rows.append(numbers(match[1]))
    if n > 1:
        totals = re.search(r"(?:Jan\.?\s*[-–]?\s*" + MONTHS[n-1][:3] +
                           r"[a-z]*\.?|Total Stopovers|Year to date)\s+([\d,.%+\s-]+)", s, re.I)
        ensure(totals and numbers(totals[1]) == list(map(sum, zip(*rows))),
               "Cumulative totals do not match months")
    report = dict(info, months=rows)
    check_table(report)
    return report


def table_pdf(info):
    import pymupdf
    data = read(info["url"])
    ensure(data.startswith(b"%PDF-"), "Monthly file is not a PDF")
    with pymupdf.open(stream=data, filetype="pdf") as doc:
        ensure(0 < len(doc) <= 30 and not doc.needs_pass, "Unexpected PDF")
        return parse_table(info, doc[0].get_text(sort=True))


def board_update(old, today):
    files = catalogue(read(BOARD).decode(), today)
    key = max(files)
    before = old.get("board")
    if before:
        ensure(key >= (before["year"], before["through"]), "Index older than stored release")
    current = table_pdf(files[key])
    previous = files.get((key[0]-1, 12))
    prior = old.get("prior")
    if previous and (not prior or not previous.items() <= prior.items()):
        prior = table_pdf(previous)
    if not prior or prior["year"] != key[0]-1:
        prior = None
    return dict(board=current, prior=prior, boardChecked=today.isoformat())


def news_links(xml, economics=False):
    rss = ET.fromstring(xml)
    urls = []
    items = rss.findall("./channel/item")
    ensure(1 <= len(items) <= 35, "Invalid news feed")
    for item in items:
        if economics and not re.search(r"economy|quarter|pioj|tourism|visitors?|gdp", item.findtext("title",""), re.I):
            continue
        url = urlsplit(item.findtext("link", ""))
        link = url._replace(query="", fragment="").geturl()
        ensure(re.fullmatch(ARTICLE, link), "Non-JIS article link")
        urls.append(link)
    return sorted(set(urls))


def bulletin(url, source, today):
    stamp = re.search(r'class=["\']date-of-story["\']>([^<]+)', source)
    ensure(stamp, "Missing JIS publication date")
    pub = date.fromisoformat(publication(stamp[1]))
    ensure(pub <= today, "Future publication date")
    article = re.search(r'<article class="jis-single-story-content">(.*?)</article>', source, re.S)
    if article:
        source = article[1]
    paragraphs = [compact(s) for s in re.findall(r"<p\b[^>]*>(.*?)</p>", source, re.I|re.S)]
    ensure(paragraphs, "No article text")
    text = " ".join(paragraphs)
    # Only a national, dated PIOJ quarter can replace the direct spending measure.
    if "Planning Institute of Jamaica" in text and "visitor expenditure" in text.lower():
        quarters = re.findall(r"\b(January|April|July|October)\s*(?:to|[-–])\s*"
                              r"(March|June|September|December)\s+(20\d\d)\s+quarter\b", text, re.I)
        if len(set(quarters)) == 1:
            first, last, year = quarters[0]
            m, y = MONTHS.index(last.title())+1, int(year)
            end = date(y,m,calendar.monthrange(y,m)[1])
            measured = [s for s in paragraphs if "visitor expenditure" in s.lower()
                        and not re.search(r"forecast|projected|expected|may|might|could|annual|fiscal|year.to.date|"
                                         r"(?:January|February|March|April|June|July|August|September|October|November|December)", s, re.I)]
            change = re.fullmatch(r"[^%$]{0,155}?\b(\d{1,2}(?:\.\d+)?) per cent (decline|increase) in "
                                  r"(?:total )?visitor expenditure, which (?:fell|rose) to US\$(\d+(?:\.\d+)?) "
                                  r"(million|billion)\.?", measured[0], re.I) if len(measured)==1 else None
            if (change and MONTHS.index(first.title())+3 == m and 0 <= (pub-end).days < 125
                    and re.search(r"(?:corresponding|same) (?:period|quarter) (?:in |of )?"+str(y-1)+r"\b", text, re.I)):
                dollars = float(change[3]) * (1000 if change[4].lower()=="billion" else 1)
                ensure(20 <= dollars <= 8000, "Check expenditure units")
                return dict(year=y, start=m-2, through=m, usdM=dollars, kind="spend",
                            change=float(change[1])*(-1 if change[2].lower()=="decline" else 1),
                            published=pub.isoformat(), url=url)
    ensure(url != MARCH, "Check changed PIOJ release")
    if url == AUG:
        ensure("2.34 million visitor arrivals and generating US$2.5 billion in earnings as at August 31" in text
               and "18 per cent down in terms of revenue" in text, "Review revised August report")
        return dict(year=2026, through=8, usdM=2500, change=-18, kind="earnings",
                    published=pub.isoformat(), url=url)
    # Require a completed calendar period AND actual national arrivals AND gross US
    # earnings together. Ignore seasonal forecasts, targets and individual markets.
    found = []
    for p in paragraphs:
        if re.search(r"\b(project\w*|expect\w*|forecast\w*|target\w*|anticipat\w*|will|could|would|may reach|"
                     r"potential|plans?|winter|summer|fiscal|capacity|diaspora|stopovers?|cruise|airport|"
                     r"overnight|scheduled|bookings?|remittances?|retained|domestic|profit|pandemic)\b", p, re.I):
            continue
        period = re.search(r"\bJanuary\s*(?:to|through|[-–])\s*("+MONTH+r")\b(?:\s*,?\s*(20\d\d))?(?!\s+\d)", p, re.I)
        annual = re.search(r"\b(?:calendar year|full year|January to December)\s+(20\d\d)\b", p, re.I)
        if not period and not annual:
            continue
        m = MONTHS.index(period[1].title())+1 if period else 12
        y = int(period[2] or pub.year) if period else int(annual[1])
        end = date(y, m, calendar.monthrange(y, m)[1])
        if not 0 <= (pub-end).days <= 105:
            continue
        match = re.search(r"\bJamaica\s+(?:has\s+)?(?:welcomed|recorded|received|hosted)\s+"
                          r"(?:(nearly|about|approximately|around)\s+)?(\d(?:\.\d{1,3})?)\s+million\s+"
                          r"(?:visitors|visitor arrivals)\b[, ]+(?:and\s+)?(?:generating|generated|earning|earned|"
                          r"bringing in|brought in)\s+(?:an estimated\s+)?US(?:D\s*)?\$\s*(\d(?:\.\d{1,3})?)\s+"
                          r"billion\s+in\s+(?:(?:tourism|foreign exchange|tourism foreign exchange)\s+)?(?:earnings|revenue)\b",p,re.I)
        if not match or len(re.findall(r"\bbillion\b", p, re.I)) != 1:
            continue
        visits, dollars = round(float(match[2])*1_000_000), round(float(match[3])*1000)
        if not (50_000*m <= visits <= 800_000*m and 200 <= dollars*1_000_000/visits <= 4000):
            continue
        found.append(dict(year=y, through=m, arrivals=visits, nearly=(match[1] or "").lower()=="nearly",
                          usdM=dollars, kind="earnings", published=pub.isoformat(), url=url))
    ensure(len(found) <= 1, "Ambiguous bulletin")
    return found[0] if found else None


def news_update(old, today):
    links = news_links(read(FEED)) + news_links(read(FINANCE), economics=True)
    records = { (r["year"],r["through"],r["kind"]):r for r in old.get("bulletins",[]) }
    if not records:
        links.append(AUG)
    spending = [r for r in records.values() if r["kind"] == "spend"]
    spend_link = max(spending,key=lambda r:(r["year"],r["through"]))["url"] if spending else MARCH
    recent = [r for r in records.values() if "arrivals" in r]
    total_link = max(recent,key=lambda r:(r["year"],r["through"]))["url"] if recent else NOV
    links.extend([spend_link, total_link])
    def check(url):
        result = bulletin(url, read(url).decode(), today)
        if url == spend_link:
            ensure(result and result["kind"]=="spend", "Review latest expenditure release")
        if url == total_link:
            ensure(result and "arrivals" in result, "Review last published totals")
        return result
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as workers:
        for r in workers.map(check, sorted(set(links))):
            if r:
                key = (r["year"],r["through"],r["kind"])
                if key not in records or r["published"] >= records[key]["published"]:
                    records[key] = r
    return dict(bulletins=[records[k] for k in sorted(records)], newsChecked=today.isoformat())


def validate(state):
    ensure(state["version"] == 1, "Unexpected file format")
    check_table(state["board"])
    if state["prior"]:
        check_table(state["prior"])
        ensure(state["prior"]["year"]+1 == state["board"]["year"] and state["prior"]["through"]==12,
               "Baseline year mismatch")
    for key in ("boardChecked","newsChecked"):
        date.fromisoformat(state[key])
    ensure(state["boardChecked"] >= state["board"]["published"], "Invalid table date")
    ensure(any("arrivals" in r for r in state["bulletins"]), "Missing national totals")
    for r in state["bulletins"]:
        ensure(re.fullmatch(ARTICLE,r["url"]) and 0 < r["usdM"] < 20000 and
               r["kind"] in ("spend","earnings") and 1 <= r["through"] <= 12 and
               -100 < r.get("change",0) < 1000 and 0 < r.get("arrivals",1) < 15_000_000,
               "Invalid release")
        if r["kind"] == "spend":
            ensure(r["through"] in (3,6,9,12) and r.get("start",1)==r["through"]-2
                   and "change" in r, "Invalid quarterly expenditure")
        end = date(r["year"],r["through"],calendar.monthrange(r["year"],r["through"])[1])
        ensure(end <= date.fromisoformat(r["published"])
               <= date.fromisoformat(state["newsChecked"]), "Invalid release date")


def update(old, today, failed):
    state = {**old}
    for label, fn in [("JTB",board_update),("JIS",news_update)]:
        try:
            result = fn(old,today)
            if old.get("board"):
                validate({**state, **result})
            state.update(result)
            print(label + " checked " + today.isoformat())
        except Exception as e:
            failed.append(label)
            print(label + " check incomplete. Kept previous figures.", type(e).__name__,
                  str(e)[:110] if isinstance(e,ValueError) else "")
    validate(state)
    return state


def main():
    today = datetime.now(JM).date()
    old = json.loads(FILE.read_text(encoding="utf-8")) if FILE.exists() else {"version":1}
    if FILE.exists() or len(sys.argv)>1:
        validate(old)
    if "--check" in sys.argv:
        return
    if "--fresh" in sys.argv:
        sys.exit(0 if min(old["boardChecked"],old["newsChecked"]) == today.isoformat() else 1)
    failed = []
    state = update(old,today,failed)
    # Only public facts and fixed source URLs can reach the site.
    output = json.dumps(state,ensure_ascii=True,sort_keys=True,indent=2)+"\n"
    if old != state:
        FILE.write_text(output,encoding="utf-8",newline="\n")
    print("Monthly breakdown through", state["board"]["year"],state["board"]["through"])
    if failed:
        sys.exit(2)


if __name__ == "__main__":
    main()
