"""Additional parish jobs from employer-published SmartRecruiters feeds."""
from datetime import datetime, timedelta, timezone
from html import unescape
import json
import re
from urllib.error import HTTPError


_API = "https://api.smartrecruiters.com/v1/companies/{}/postings?country=jm&limit=100"
EMPLOYERS = {
    "reddys": ("Dr Reddy's Laboratories Limited", _API.format("DrReddysLaboratoriesLimited")),
    "mariposa": ("Grupo Mariposa", _API.format("GrupoMariposa1")),
}
_JM = timezone(timedelta(hours=-5))
_PARISHES = {name.casefold(): name for name in (
    "Clarendon", "Hanover", "Kingston", "Manchester", "Portland", "St Andrew",
    "St Ann", "St Catherine", "St Elizabeth", "St James", "St Mary", "St Thomas",
    "Trelawny", "Westmoreland",
)}


def _read(fetch, url):
    raw = fetch(url)
    if not isinstance(raw, str) or len(raw.encode("utf-8")) > 2_000_000:
        raise ValueError("Invalid employer response")
    return json.loads(raw)


def _day(timestamp):
    value = datetime.fromisoformat(timestamp.replace("Z", "+00:00"))
    if value.tzinfo is None:
        raise ValueError("Missing posting timezone")
    return value.astimezone(_JM).date()


def _place(ad, company, today):
    loc = ad["location"]
    if (ad["company"]["identifier"] != company or ad["visibility"] != "PUBLIC"
            or loc["country"].lower() != "jm" or loc.get("remote") is not False
            or not 0 <= (today - _day(ad["releasedDate"])).days <= 90
            or (ad.get("unpublishOn") and _day(ad["unpublishOn"]) <= today)):
        return None
    # Use the duty station's parish, never infer one from a city or sales territory.
    region = (loc.get("region") or "").strip().casefold().removesuffix(" parish")
    parish = _PARISHES.get(re.sub(r"^(?:saint|st\.) ", "st ", region))
    city = " ".join((loc.get("city") or "").split())
    if parish and 2 <= len(city) <= 80 and not re.search(r"[<>]", city):
        return parish, city


def _posting(ad, key, company, place, today):
    if (str(ad["id"]) != key or ad.get("active") is not True
            or _place(ad, company, today) != place):
        return None
    url = ad["postingUrl"]
    prefix = f"https://jobs.smartrecruiters.com/{company}/{key}"
    if (not re.fullmatch(re.escape(prefix) + r"(?:-[A-Za-z0-9_-]+)?", url)
            or ad.get("applyUrl") not in (url, url + "?oga=true")):
        return None
    title = " ".join(unescape(ad["name"]).split())
    kind = ad["typeOfEmployment"]["label"]
    if (kind not in ("Full-time", "Part-time", "Contract", "Temporary", "Internship")
            or not 3 <= len(title) <= 130 or re.search(r"[<>]", title)):
        return None
    text = " ".join(section.get("text") or "" for section in ad["jobAd"]["sections"].values())
    text = " ".join(re.sub(r"<[^>]*>", " ", unescape(text)).split())
    # Without a standardised deadline, defer ambiguous windows to manual review.
    if len(text) < 100 or re.search(
            r"talent pool|expression of interest|future opportunities|internal (?:applicants |candidates )?only"
            r"|applications? (?:are )?closed|no longer (?:available|accepting)|position (?:is|has been) filled"
            r"|closing date|applications? (?:close|deadline|due)|deadline (?:for|to) appl|apply (?:before|by)\b",
            title + " " + text, re.I):
        return None
    return dict(title=title, parish=place[0], place=place[1], format=kind, url=url)


def load(sourceId, fetch, todayDateObject):
    """Return a bounded sample of rechecked roles. Propagate outages to the refresh job."""
    _, url = EMPLOYERS[sourceId]
    base = url.split("?")[0]
    company = base.split("/")[-2]
    index = _read(fetch, url)
    rows = index["content"]
    if not isinstance(rows, list) or len(rows) != index["totalFound"] or len(rows) > 100:
        raise ValueError("Incomplete employer index")
    result, seen, titles = [], set(), set()
    for row in sorted(rows, key=lambda item: item["releasedDate"], reverse=True):
        key = str(row["id"])
        if not re.fullmatch(r"[0-9]{1,20}", key) or key in seen:
            continue
        place = _place(row, company, todayDateObject)
        if not place:
            continue
        if len(seen) >= 18:
            break
        seen.add(key)
        try:
            ad = _read(fetch, base + "/" + key)
        except HTTPError as e:
            if e.code in (404, 410):
                continue
            raise
        job = _posting(ad, key, company, place, todayDateObject)
        if job and (job["title"].casefold(), place) not in titles:
            # Respect both the index and posting removal dates. This is not a deadline.
            cutoffs = [_day(obj["unpublishOn"]) for obj in (ad, row) if obj.get("unpublishOn")]
            if cutoffs:
                job["expires"] = min(cutoffs).isoformat()
            titles.add((job["title"].casefold(), place))
            result.append(job)
    return result
