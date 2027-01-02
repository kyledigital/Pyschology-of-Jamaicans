"""Public iSIMS application choices, never a count or guarantee of seats."""
import re
from datetime import datetime
from html.parser import HTMLParser


TRAINING = {
    "vtdi": ("Vocational Training Development Institute", "https://isims.vtdi.edu.jm/apply/default.aspx?o=progdetails"),
    "kcc": ("Knox Community College", "https://isims.kcc.edu.jm/apply/default.aspx?o=progdetails"),
    "moneague": ("The Moneague College", "https://isims.moneaguecollege.edu.jm/apply/"),
    "pcc": ("Portmore Community College", "https://isims.pcc.edu.jm/apply/"),
    "btcc": ("Brown’s Town Community College", "https://isims.btcc.edu.jm/apply/default.aspx?o=progdetails"),
    "ctc": ("Church Teachers’ College", "https://isims.ctc.edu.jm/apply/"),
    "case": ("College of Agriculture, Science and Education", "https://isims.case.edu.jm/apply/"),
    "sstc": ("Sam Sharpe Teachers’ College", "https://isims.sstc.edu.jm/apply/"),
    "bmc": ("Bethlehem Moravian College", "https://isims.bmc.edu.jm/apply/"),
    "mind": ("Management Institute for National Development", "https://isims.mind.edu.jm/apply/"),
    "ttpc": ("Trench Town Polytechnic College", "https://isims.ttpc.edu.jm/apply/"),
}

# Campus labels are local to their institution. Ignore unfamiliar extensions.
_CAMPUS = {
    "vtdi": {},  # Only explicitly online courses.
    # https://kcc.edu.jm/contact/
    "kcc": {"spalding": "Clarendon", "may pen": "Clarendon", "cobbla": "Manchester",
            "mandeville": "Manchester"},
    # https://moneaguecollege.edu.jm/contact-us/
    "moneague": {"main campus": "St Ann", "linstead": "St Catherine", "st. mary": "St Mary"},
    # https://www.pcc.edu.jm/contact.html
    "pcc": {"main campus": "St Catherine", "old harbour": "St Catherine"},
    # https://btcc.edu.jm/our-campuses/
    "btcc": {"main campus (browns town)": "St Ann", "technical campus": "St Ann",
             "nursing campus": "St Ann"},
    # https://www.ctc.edu.jm/contact-us
    "ctc": {"main campus": "Manchester", "extension campus": "St Ann"},
    # https://case.edu.jm/contact-us-two/ and https://www.heart-nsta.org/locations/
    "case": {"case main campus": "Portland", "ebony park heart academy": "Clarendon"},
    # https://sstc.edu.jm/contact/
    "sstc": {"main campus": "St James"},
    # https://www.bmc.edu.jm/content/Student%20Handbook.pdf#page=8
    "bmc": {"main campus": "St Elizabeth"},
    # https://jis.gov.jm/mind-launches-repository-of-public-sector-publications-and-research/
    "mind": {"main campus": "St Andrew"},
    # Kingston 12 is the postal area. JIS identifies the college in South St Andrew.
    # https://jis.gov.jm/trench-town-polytechnic-college-providing-training-for-the-labour-market/
    "ttpc": {"main campus": "St Andrew"},
}
_FIELD = re.compile(r"_repProgrs_(lbSelect|lblCampus|lblstartDate|lblappDeadline|lblDesc|lblEntry)_(\d+)$", re.I)
_REQUIRED = {"lbselect", "lblcampus", "lblstartdate", "lblappdeadline"}
_CLOSED = re.compile(
    r"\b(closed|cancelled|canceled|postponed|suspended|unavailable|expired|wait[ -]?list(?:ed)?|"
    r"waiting list|no (?:more )?(?:seats|spaces|places)|not (?:yet )?open|not accepting|"
    r"full(?![\s-]?time))\b", re.I)
_FORMAT = re.compile(r"\s+(full[ -]?time|part[ -]?time|evening|weekend|online)\s*$", re.I)


class _Choices(HTMLParser):
    """Join only explicitly matched fields by repeater index, never by page order."""

    def __init__(self):
        super().__init__()
        self.rows = {}
        self.field = None
        self.unavailable = set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        match = _FIELD.search(attrs.get("id") or "")
        if not match:
            return
        field, index = match.groups()
        field = field.lower()
        row = self.rows.setdefault(index, {})
        if self.field or field in row:
            raise ValueError("Unexpected iSIMS item structure")
        if field == "lbselect":
            action = (attrs.get("href") or "").strip().lower()
            if tag != "a" or not action.startswith("javascript:__dopostback(") or (
                "disabled" in attrs or "hidden" in attrs or
                attrs.get("aria-disabled") == "true" or attrs.get("aria-hidden") == "true"
                or "disabled" in (attrs.get("class") or "").lower()
                or _CLOSED.search(attrs.get("class") or "")
                or "display:none" in (attrs.get("style") or "").replace(" ", "").lower()
                or _CLOSED.search(attrs.get("title") or "")
            ):
                self.unavailable.add(index)
        self.field = (tag, row, field)
        row[field] = ""

    def handle_data(self, data):
        if self.field:
            _, row, field = self.field
            row[field] += data

    def handle_endtag(self, tag):
        if self.field and self.field[0] == tag:
            _, row, field = self.field
            row[field] = " ".join(row[field].split())
            self.field = None


def _date(text, month_only=False):
    tail = " %Y" if month_only else " %d, %Y"
    for month in ("%B", "%b"):
        try:
            return datetime.strptime(text, month + tail).date()
        except ValueError:
            pass
    return None


def parse(source_id, html, today):
    """Keep enabled choices with a dated deadline and unambiguously future start."""
    if source_id not in TRAINING:
        raise ValueError("Unknown school")
    choices = _Choices()
    choices.feed(html)
    choices.close()
    if choices.field or not choices.rows:
        raise ValueError("Missing or incomplete iSIMS application choices")
    results = {}
    for index, row in choices.rows.items():
        if not _REQUIRED.issubset(row):
            raise ValueError("Unmatched iSIMS fields")
        if index in choices.unavailable or any(_CLOSED.search(t) for t in row.values()):
            continue
        place = row["lblcampus"]
        parish = _CAMPUS[source_id].get(place.casefold())
        if place.casefold() == "online":
            parish = ""
        deadline = _date(row["lblappdeadline"])
        projected = _date(row["lblstartdate"], month_only=True)
        # The listings give no closing hour. Hide the intake on deadline day.
        if not deadline or deadline <= today or not projected:
            continue
        title, sep, when = row["lbselect"].rpartition(" - ")
        suffix = f" ({place})"
        if not sep or not title.casefold().endswith(suffix.casefold()):
            continue
        start = _date(when)
        # If the school publishes only a month, expire on its first day.
        # Never present an inferred first-of-month date as a real start.
        day = start or _date(when, month_only=True)
        if not day or day.replace(day=1) != projected or day <= today:
            continue
        title = title[:-len(suffix)].strip()
        mode = _FORMAT.search(title)
        if not mode:
            continue
        # Online (Kingston) names an administering campus, not an in-person class.
        if mode[1].casefold() == "online":
            place, parish = "Online", ""
        if parish is None:
            continue
        fmt = re.sub(r"[ -]?time$", "-time", mode[1].lower()).capitalize()
        title = re.sub("^Associate Degree in Associate of ", "Associate of ", title[:mode.start()].strip())
        if not title or len(title) > 180 or any(c in title for c in "<>"):
            continue
        # Keep an evening intake distinct from its regular counterpart.
        if title.casefold().endswith(" evening"):
            title = title[:-8].rstrip()
            fmt += " · Evening"
        key = (title.casefold(), place.casefold(), fmt, day)
        entry = dict(title=title, parish=parish, place=place, format=fmt,
                     deadline=deadline.isoformat(), start=start.isoformat() if start else day.strftime("%Y-%m"))
        if key not in results or entry["deadline"] < results[key]["deadline"]:
            results[key] = entry
    return list(results.values())
