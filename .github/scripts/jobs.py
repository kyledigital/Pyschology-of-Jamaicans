"""Daily public job snapshot. No credentials, application data or third-party HTML in the output."""
from datetime import datetime, timedelta, timezone
import html
import json
from pathlib import Path
import re
import sys
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

JM = timezone(timedelta(hours=-5))
FILE = Path(__file__).resolve().parents[2] / "assets/jobs-daily.json"
SU = "https://api.smartrecruiters.com/v1/companies/Sutherland/postings"
CA = "https://boards-api.greenhouse.io/v1/boards/canonical/jobs"
SOURCES = ("Sutherland", "Canonical")
CAP = 18  # Bound calls per employer, newest matching ads first.


def get(url):
    # Only request fixed API hosts and numeric posting IDs, never follow links from an ad.
    for attempt in range(2):
        try:
            request = Request(url, headers={"Accept": "application/json", "User-Agent": "LearnJamaica-Jobs/1.0"})
            with urlopen(request, timeout=12) as response:
                if response.url != url or response.status != 200:
                    raise ValueError("unexpected response")
                return json.loads(response.read(4_000_000))
        except HTTPError as error:
            if error.code in (404, 410):
                return None
            if attempt or error.code < 500:
                raise
        except (URLError, TimeoutError):
            if attempt:
                raise
        time.sleep(2)


def words(text):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", html.unescape(text))).split())


def published(row, remote):
    return datetime.fromisoformat(row["first_published" if remote else "releasedDate"].replace("Z", "+00:00")).astimezone(JM).date()


def field(title, remote):
    if re.search(r"open roles|talent pool|expression of interest|future opportunities|internal only", title, re.I):
        return
    for pattern, category in [
        (r"paid media|media buyer|paid social|paid search", "paid"),
        (r"technical author|technical writer|marketing|social media|content|copywrit|public relations", "content"),
        (r"(?:graphic|visual|brand|web|product|ux|ui) design|creative director|video editor", "creative"),
        (r"web developer|web engineer|front[- ]?end", "web"),
        (r"business development", "growth"),
        (r"support|customer (?:service|experience)|service desk|applications processing|scheduling|claims|collections|escalations", "support"),
    ]:
        if re.search(pattern, title, re.I):
            return category


def global_role(detail, text):
    location = detail["location"]["name"]
    # A country picker or a "Worldwide" heading alone is not sufficient.
    permits = any(
        v.get("label") == "Jamaica"
        for q in detail["questions"] if "currently work" in q["label"].lower()
        for f in q["fields"] for v in f.get("values", [])
    )
    scope = re.search(r"remote globally|globally remote|remote worldwide|remote.{0,60}across the globe|worldwide remote", text, re.I)
    restriction = re.search(
        r"\b(?:exclu(?:de|ding|des)|except|restricted to|only open to|must (?:be |live |reside )|based in |residents? of )"
        r".{0,55}(?:Jamaica|Caribbean|countries|USA|Europe|EMEA|APAC|United States|UK|Canada|Asia|Africa|region|time ?zones?)"
        r"|\b(?:EMEA|APAC|European|US|Europe|American|UK|Americas) (?:time ?zones?|only)\b"
        r"|(?:eligible|right|permission|authori[sz]ed) to work in\b|(?:location|country) restrictions"
        r"|(?:cannot|unable to|do not|not able to) (?:hire|employ|accept|consider)"
        r"|(?:must|required|only).{0,50}(?:UTC|GMT|reside in|based in|time ?zones?|citizenship)",
        text, re.I)
    return permits and scope and re.search(r"Americas|Worldwide", location, re.I) and not restriction


def posting(company, row, detail, today):
    remote = company == "Canonical"
    key = str(row["id"])
    if not detail or str(detail["id"]) != key or not key.isdigit():
        return
    title = words(detail["title" if remote else "name"])
    role = field(title, remote)
    if not role or not 3 <= len(title) <= 130 or re.search(r"[<>]", title):
        return
    if remote:
        url = "https://job-boards.greenhouse.io/canonical/jobs/" + key
        if detail["company_name"] != company or detail["absolute_url"] != url or detail["language"] != "en":
            return
        text = words(detail["content"])
        if not global_role(detail, text):
            return
        city = "Worldwide"
        contract = next((m["value"] for m in detail.get("metadata") or [] if m["name"] == "Employment Length"), "")
    else:
        loc = detail["location"]
        if (detail["active"] is not True or detail["visibility"] != "PUBLIC" or
                detail["company"]["identifier"] != company or loc["country"].lower() != "jm" or loc.get("remote")):
            return
        url = detail["postingUrl"]
        if not re.fullmatch(r"https://jobs\.smartrecruiters\.com/Sutherland/" + key + r"(?:-[a-zA-Z0-9_-]+)?", url):
            return
        if not detail.get("applyUrl"):
            return
        city = re.sub(r"(?: Parish)?(?:, Jamaica)?$", "", loc["city"].strip(), flags=re.I)
        if not city or len(city) > 80 or re.search(r"[<>]", city):
            return
        text = words(" ".join(v.get("text", "") for v in detail["jobAd"]["sections"].values()))
        contract = detail["typeOfEmployment"]["label"]
    # Leave non-standard deadlines and restrictions to manual review.
    if len(text) < 100 or re.search(
            r"applications? (?:are )?closed|no longer (?:available|accepting)|position (?:is|has been) filled"
            r"|closing date|applications? (?:close|deadline|due)|deadline (?:for|to) appl|apply (?:before|by)\b|internal (?:applicants|candidates) only",
            text, re.I):
        return
    date = published(row, remote)
    if date > today or (not remote and published(detail, False) > today):
        return
    full = contract == "Full-time"
    kind = {"Full-time":"full", "Part-time":"part", "Temporary":"temporary", "Contract":"contract",
            "Internship":"intern"}.get(contract, "unlisted")
    if re.search(r"\btemporary\b", title, re.I):
        kind = "temporary"
    elif re.search(r"\bintern(ship)?\b", title, re.I):
        kind = "intern"
    shift = bool(re.search(r"assigned shift|flexible shifts?|rotating shifts?", text, re.I))
    return dict(id=("ca-" if remote else "su-") + key, title=title, role=role, place=city, url=url,
                type=kind, fullTime=full, hours="shift" if shift else "unknown", published=date.isoformat())


def scan(company, today, fetch):
    remote = company == "Canonical"
    payload = fetch(CA if remote else SU + "?country=jm&limit=100")
    if not payload:
        raise ValueError("empty API response")
    rows = payload["jobs" if remote else "content"]
    total = payload["meta"]["total"] if remote else payload["totalFound"]
    if not isinstance(rows, list) or len(rows) != total:
        raise ValueError("incomplete index")
    candidates = []
    for row in rows:
        if not str(row["id"]).isdigit() or not field(row["title" if remote else "name"], remote):
            continue
        if remote and not re.search(r"Americas|Worldwide", row["location"]["name"], re.I):
            continue
        if not remote and row["location"]["country"].lower() != "jm":
            continue
        candidates.append(row)
    jobs, seen, failed = [], set(), 0
    for row in sorted(candidates, key=lambda item: published(item, remote), reverse=True)[:CAP]:
        url = (CA if remote else SU) + "/" + str(row["id"]) + ("?questions=true" if remote else "")
        try:
            job = posting(company, row, fetch(url), today)
        except (KeyError, ValueError, AttributeError, TypeError, OSError, EOFError) as error:
            print(company, "detail unavailable:", type(error).__name__)
            failed += 1
            continue
        if job:
            pair = (job["title"].casefold(), job["place"].casefold())
            if job["id"] not in seen and pair not in seen:
                seen.update((pair, job["id"]))
                jobs.append(job)
    if failed and failed == min(len(candidates), CAP):
        raise ValueError("no detail responses")
    return dict(checked=today.isoformat(), jobs=jobs, partial=bool(failed))


def refresh(previous, today, fetch=get):
    sources = {}
    for company in SOURCES:
        try:
            sources[company] = scan(company, today, fetch)
        except (KeyError, ValueError, AttributeError, TypeError, OSError, EOFError) as error:
            print(company, "index unavailable:", type(error).__name__)
            old = previous.get("sources", {}).get(company, {})
            yesterday = (today - timedelta(days=1)).isoformat()
            recent = old if yesterday <= (old.get("checked") or "") <= today.isoformat() else {}
            sources[company] = dict(checked=recent.get("checked"), jobs=recent.get("jobs", []), partial=True)
        result = sources[company]
        print(company, result["checked"], len(result["jobs"]), "partial" if result["partial"] else "complete")
    return dict(version=1, attempted=today.isoformat(), sources=sources)


def fresh(data, today):
    return all(data.get("sources", {}).get(k, {}).get("checked") == today.isoformat()
               and data["sources"][k]["partial"] is False for k in SOURCES)


if __name__ == "__main__":
    now = datetime.now(JM).date()
    old = json.loads(FILE.read_text(encoding="utf-8")) if FILE.is_file() else {}
    if "--fresh" in sys.argv:
        sys.exit(0 if fresh(old, now) else 1)
    new = refresh(old, now)
    if fresh(new, now):
        new["completedAt"] = datetime.now(JM).isoformat(timespec="seconds")
    FILE.write_text(json.dumps(new, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
