"""Offline fixtures. Run before the public-feed check, never used as site content."""
from datetime import date, timedelta
from unittest import TestCase, main
from jobs import CA, SU, fresh, posting, refresh

TODAY = date(2026, 12, 16)
WHEN = "2026-12-16T13:00:00Z"
TEXT = "Read the application and check the requirements for this role. " * 3


def local(key="100"):
    url = "https://jobs.smartrecruiters.com/Sutherland/" + key + "-support"
    return dict(id=key, name="Customer Support", releasedDate=WHEN, active=True,
                company=dict(identifier="Sutherland"), visibility="PUBLIC",
                location=dict(country="jm", city="Kingston"), postingUrl=url, applyUrl=url,
                typeOfEmployment=dict(label="Full-time"),
                jobAd=dict(sections=dict(jobDescription=dict(text=TEXT))))


def remote():
    return dict(id=200, title="Web Developer", first_published=WHEN, company_name="Canonical",
                absolute_url="https://job-boards.greenhouse.io/canonical/jobs/200",
                location=dict(name="Home based - Worldwide"), language="en", content="Globally remote role. " + TEXT,
                questions=[dict(label="Where do you currently work?", fields=[dict(values=[dict(label="Jamaica")])])])


def feed(url):
    if url == CA:
        return dict(jobs=[remote()], meta=dict(total=1))
    if url.startswith(SU + "?"):
        return dict(content=[local(), local("101")], totalFound=2)
    return remote() if url.startswith(CA) else local(url.split("/")[-1])


class TestFeed(TestCase):
    def test_remote(self):
        d = remote()
        self.assertIsNotNone(posting("Canonical", d, d, TODAY))
        for edits in (dict(content=TEXT), dict(questions=[]), dict(content=d["content"]+" Based in EMEA timezones"),
                      dict(absolute_url="https://example.org/"), dict(content=d["content"]+" excluding Jamaica"),
                      dict(content=d["content"]+" Applications close tomorrow.")):
            self.assertIsNone(posting("Canonical", d, d | edits, TODAY), edits.keys())

    def test_site(self):
        d = local()
        for edits in (dict(active=False), dict(visibility="PRIVATE"), dict(location=dict(country="us")),
                      dict(name="<b>Not a role</b>"), dict(postingUrl=d["postingUrl"]+"?redirect=bad"),
                      dict(applyUrl=None), dict(releasedDate="2026-12-18T06:00:00Z")):
            self.assertIsNone(posting("Sutherland", d, d | edits, TODAY))
        self.assertIsNone(posting("Sutherland", d, None, TODAY))

    def test_add_dedupe_withdraw(self):
        good = refresh({}, TODAY, feed)
        self.assertTrue(fresh(good, TODAY))
        self.assertEqual([len(s["jobs"]) for s in good["sources"].values()], [1,1])
        gone = refresh(good, TODAY, lambda url: None if url.startswith(CA+"/") else feed(url))
        self.assertEqual(gone["sources"]["Canonical"]["jobs"], [])
        empty = refresh(good, TODAY, lambda url: dict(content=[], totalFound=0) if url.startswith(SU) else feed(url))
        self.assertFalse(empty["sources"]["Sutherland"]["jobs"])

    def test_failure_is_not_a_new_verification(self):
        def outage(url):
            if url == CA:
                raise TimeoutError()
            return feed(url)
        good = refresh({}, TODAY, feed)
        for days in (1,2):
            day = TODAY + timedelta(days=days)
            result = refresh(good, day, outage)
            self.assertFalse(fresh(result, day))
            self.assertEqual(result["sources"]["Sutherland"]["checked"], day.isoformat())
            ca = result["sources"]["Canonical"]
            self.assertEqual(len(ca["jobs"]), 2-days)
            self.assertEqual(ca["checked"], TODAY.isoformat() if days == 1 else None)
            self.assertTrue(fresh(refresh(result, day, feed), day))

    def test_partial_does_not_renew_missing_jobs(self):
        def partial(url):
            if url.endswith("/100"):
                raise TimeoutError()
            return feed(url)
        result = refresh({}, TODAY, partial)
        self.assertFalse(fresh(result, TODAY))
        self.assertEqual([j["id"] for j in result["sources"]["Sutherland"]["jobs"]], ["su-101"])


if __name__ == "__main__":
    main()
