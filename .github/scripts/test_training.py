"""Network-free iSIMS fixtures matching the colleges' public apply forms."""
from datetime import date
from unittest import TestCase

from training import TRAINING, parse

TODAY = date(2027, 1, 1)


def row(index=0, place="Spalding", start="Sep 01, 2027", month="September 2027",
        deadline="August 31, 2027", title="Associate Degree in Business Administration",
        mode="Part Time", desc="", attr=""):
    field = "ContentPlaceHolder1_AppProgrammeChoice_repProgrs_"
    return f"""
        <div class="p5">
          <a id="{field}lbSelect_{index}" href="javascript:__doPostBack()" {attr}>
            {title} {mode} ({place}) - {start}
          </a>
          <span id="{field}lblDesc_{index}">{desc}</span>
          <span id="{field}lblEntry_{index}">Check requirements</span>
          <small>
            <strong>Campus:</strong><span id="{field}lblCampus_{index}">{place}</span>
            | <strong>Projected Start Date:</strong><span id="{field}lblstartDate_{index}">{month}</span>
            | <strong>Application Deadline Date:</strong>
            <span id="{field}lblappDeadline_{index}">{deadline}</span>
          </small>
        </div>"""


class TrainingTest(TestCase):
    def test_remote_even_with_an_admin_campus(self):
        self.assertEqual(parse("vtdi", row(place="Kingston"), TODAY), [])
        entry = parse("vtdi", row(place="Kingston", mode="Online"), TODAY)[0]
        self.assertEqual((entry["place"],entry["parish"]), ("Online",""))

    def test_campus_evidence(self):
        labels = {
            "vtdi": ("Online", ""),
            "kcc": ("Cobbla", "Manchester"), "ctc": ("Main Campus", "Manchester"),
            "case": ("CASE Main Campus", "Portland"), "sstc": ("Main Campus", "St James"),
            "moneague": ("St. Mary", "St Mary"), "pcc": ("Old Harbour", "St Catherine"),
            "btcc": ("Main Campus (Browns Town)", "St Ann"),
            "bmc": ("Main Campus", "St Elizabeth"), "mind": ("Main Campus", "St Andrew"),
            "ttpc": ("Main Campus", "St Andrew"),
        }
        self.assertEqual(labels.keys(), TRAINING.keys())
        for school, (place, parish) in labels.items():
            with self.subTest(school=school):
                self.assertEqual(parse(school, row(place=place), TODAY)[0]["parish"], parish)

    def test_output_and_duplicates(self):
        self.assertEqual(parse("kcc", row() + row(1, mode="Part-Time"), TODAY), [
            dict(title="Associate Degree in Business Administration", format="Part-time",
                 parish="Clarendon", place="Spalding", start="2027-09-01", deadline="2027-08-31")
        ])

    def test_different_intakes_and_campuses_remain_distinct(self):
        html = row(0, "Main Campus", mode="Full Time") + row(1, "Linstead") + row(2, "Main Campus")
        self.assertEqual([r["parish"] for r in parse("moneague", html, TODAY)],
                         ["St Ann", "St Catherine", "St Ann"])

    def test_month_precision(self):
        html = row(place="Main Campus", start="Jan 2027", month="January 2027",
                   deadline="January 3, 2027", title="Associate Degree in Associate of Science in Business")
        data = parse("pcc", html, date(2026, 12, 31))[0]
        self.assertEqual(data["start"], "2027-01")
        self.assertEqual(data["title"], "Associate of Science in Business")
        self.assertEqual(parse("pcc", html, TODAY), [])

    def test_do_not_infer_seats_or_openings(self):
        for html in [
            row(start="Jan 01, 2027", month="January 2027"),
            row(start="Aug 22, 2026", month="August 2026"), row(start="TBD"),
            row(deadline="December 31, 2026"), row(deadline="January 33, 2027"),
            row(deadline=""), row(month="August 2027"), row(place="Unknown centre"),
            row(attr='aria-disabled="true"'), row(attr='class="aspNetDisabled"'),
            row(desc="FULL"), row(desc="Applications closed"), row(desc="Waiting list only"),
            row(desc="Applications not yet open"), row(attr="hidden"),
            row().replace(" href=\"javascript:__doPostBack()\"", ""),
        ]:
            with self.subTest(html=html[:250]):
                self.assertEqual(parse("kcc", html, TODAY), [])

    def test_online_and_deadline_today(self):
        self.assertEqual(parse("kcc", row(deadline="January 1, 2027"), TODAY), [])
        html = row(place="Online", deadline="January 2, 2027", title="Food &amp; Agriculture")
        choice = parse("kcc", html, TODAY)[0]
        self.assertEqual((choice["parish"], choice["title"]), ("", "Food & Agriculture"))

    def test_evening_and_disabled_choices(self):
        html = row(mode="Evening Part Time") + row(1, mode="Part Time")
        self.assertEqual([r["format"] for r in parse("kcc", html, TODAY)],
                         ["Part-time · Evening", "Part-time"])
        self.assertEqual(parse("kcc", row().replace("javascript:__doPostBack()", "#"), TODAY), [])

    def test_incomplete_is_not_a_successful_check(self):
        for html in ["<html>Access denied</html>", "", row() + row(), row().replace("lblCampus", "renamed"),
                     row().split("August 31")[0]]:
            with self.assertRaises(ValueError):
                parse("kcc", html, TODAY)
