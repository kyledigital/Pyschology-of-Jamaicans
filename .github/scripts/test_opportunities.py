"""Offline tests for the daily job and its fail-closed publication boundary."""
from datetime import date
from unittest import TestCase
from unittest.mock import patch

import opportunities as op


class Checks(TestCase):
    day = date(2027, 1, 1)

    def test_retry_only_missing_sources(self):
        previous = dict(day=self.day.isoformat(), version=1, sources={
            k:dict(provider=p, kind=op.kind(k), checked=self.day.isoformat(), items=[])
            for k,(p,_) in op.SOURCES.items()
        })
        previous['sources']['pcc'] = dict(issue=True)
        with patch.object(op, 'check_source', return_value=dict(issue=True)) as check:
            op.collect(self.day, previous)
            check.assert_called_once_with('pcc', self.day)
            check.reset_mock()
            op.collect(date(2027, 1, 2), previous)
            self.assertEqual(check.call_count, len(op.SOURCES))

    def test_offline_does_not_refresh_or_repeat_old_records(self):
        with patch.object(op, "fetch", side_effect=TimeoutError):
            source = op.check_source("utech", self.day)
        self.assertTrue(source['issue'])
        self.assertNotIn('checked', source)
        self.assertFalse(source['items'])
        with self.assertRaises(ValueError):
            op.validate("utech", dict(source, checked=self.day.isoformat()), self.day)

    def test_deadline_day_expires_without_request(self):
        with patch.object(op, 'fetch', side_effect=AssertionError):
            for key, (_, _, _, deadline) in op.CALLS.items():
                self.assertEqual(op.calls(key, date.fromisoformat(deadline)), [])

    def test_text_and_deadline_both_required(self):
        words = ("Academic year beginning August 2027/2028 is <b>now open</b>. "
                 "March 31, 2027 for Regular Applications")
        with patch.object(op, "fetch", return_value=words):
            self.assertEqual(len(op.calls("utech", self.day)), 1)
        for text in [words.replace('31', '20'), words + ' Applications are closed',
                     '<script>' + words + '</script>', '200 OK']:
            with patch.object(op, "fetch", return_value=text), self.assertRaises(ValueError):
                op.calls("utech", self.day)

    def test_changed_notice_requires_review(self):
        link = "Chinese government scholarships 2027/2028 applications are invited " + op.PDF
        with patch.object(op, 'fetch', side_effect=[link, b'new document']), self.assertRaises(ValueError):
            op.calls("china", self.day)

    def test_benefit_checks_do_not_roll_forward(self):
        base = 'now refunding from: 2019 applications for contributions made in 2019 or earlier open january 1, 2027 on nht online'
        self.assertTrue(op.verify_guide("nht", base))
        self.assertFalse(op.verify_guide("nht", base.replace('2019','2020')))
        self.assertFalse(op.verify_guide("heart", "contact us"))
        self.assertFalse(op.verify_guide("jadep", "60 years and over"))

    def test_campus_fields_and_dates(self):
        key = 'moneague'
        provider, url = op.SOURCES[key]
        row = dict(title="Example", format="Full-time", parish="St Ann", place="Main Campus",
                   url=url, start="2027-02", deadline="2027-01-18")
        def check(rows):
            op.validate(key, dict(provider=provider, checked=self.day.isoformat(),
                                  kind='course', items=rows), self.day)
        check([row])
        for override in (dict(url='https://example.com/'), dict(parish='Unknown'), dict(start='2027-01'),
                         dict(deadline='2026-12-31'), dict(title='<svg>'), dict(notes='arbitrary')):
            with self.assertRaises(ValueError):
                check([{**row, **override}])
        with self.assertRaises(ValueError):
            check([row, row])
