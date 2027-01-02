import json
import unittest
from datetime import date
from urllib.error import HTTPError

from employers import EMPLOYERS, load


class EmployerTest(unittest.TestCase):
    today = date(2027, 1, 1)
    source = "mariposa"
    index = EMPLOYERS[source][1]
    detail = index.split("?")[0] + "/123"
    link = "https://jobs.smartrecruiters.com/GrupoMariposa1/123-production-team-lead"

    def setUp(self):
        self.row = dict(id="123", company=dict(identifier="GrupoMariposa1"),
                        visibility="PUBLIC", releasedDate="2026-12-09T23:47:13Z",
                        location=dict(country="jm", region="St. Andrew Parish",
                                      city="Kingston", remote=False))
        self.ad = dict(self.row, name="Production Team Lead", active=True,
                       postingUrl=self.link, applyUrl=self.link + "?oga=true",
                       typeOfEmployment=dict(label="Full-time"),
                       jobAd=dict(sections=dict(description=dict(text="Duties. " * 20))))
        self.calls = []

    def fetch(self, url):
        self.calls.append(url)
        if url == self.index:
            return json.dumps(dict(content=[self.row, self.row], totalFound=2))
        self.assertEqual(url, self.detail)
        return json.dumps(self.ad)

    def read(self):
        return load(self.source, self.fetch, self.today)

    def test_earliest_removal_day_in_jamaica(self):
        self.ad['unpublishOn'] = '2027-01-04T15:00:00Z'
        self.row['unpublishOn'] = '2027-01-04T03:00:00Z'
        job = self.read()[0]
        self.assertEqual(job['expires'], '2027-01-03')
        self.assertNotIn('deadline', job)

    def test_parish_and_dedupe(self):
        self.assertEqual(self.read(), [dict(title="Production Team Lead", parish="St Andrew",
                                             place="Kingston", format="Full-time", url=self.link)])
        self.assertEqual(self.calls, [self.index, self.detail])

    def test_untrusted_metadata(self):
        for key, value in (("active", False), ("id", 456), ("visibility", "PRIVATE"),
                           ("company", dict(identifier="Other")), ("applyUrl", ""),
                           ("postingUrl", self.link + "?redirect=x"), ("name", "Talent pool"),
                           ("releasedDate", "2026-08-20T00:00:00Z"),
                           ("releasedDate", "2027-01-02T05:00:00Z"),
                           ("unpublishOn", "2027-01-01T05:00:00Z")):
            with self.subTest(key=key, value=value):
                initial = self.ad
                self.ad = dict(initial, **{key: value})
                self.assertEqual(self.read(), [])
                self.ad = initial

    def test_no_city_inference_or_unverified_change(self):
        for changes in (dict(region=None), dict(country="us"),
                        dict(region="Manchester"), dict(remote=True)):
            with self.subTest(changes=changes):
                self.ad["location"] = dict(self.row["location"], **changes)
                self.assertEqual(self.read(), [])

    def test_recheck_deadline_and_gone(self):
        self.ad["jobAd"]["sections"]["description"]["text"] += "<p>Apply by Friday</p>"
        self.assertEqual(self.read(), [])
        def gone(url):
            if url == self.index:
                return self.fetch(url)
            raise HTTPError(url, 410, "Gone", None, None)
        self.assertEqual(load(self.source, gone, self.today), [])

    def test_no_arbitrary_fetch_or_partial_index(self):
        self.row["id"] = "../123"
        self.assertEqual(self.read(), [])
        self.assertEqual(self.calls, [self.index])
        for response in ('{"content":[],"totalFound":1}', '"' + 'a' * 2_000_000 + '"'):
            with self.assertRaises(ValueError):
                load(self.source, lambda url: response, self.today)


if __name__ == "__main__":
    unittest.main()
