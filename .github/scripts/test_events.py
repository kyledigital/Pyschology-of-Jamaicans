import copy
from datetime import datetime, timedelta
import unittest
import events

NOW=datetime(2026,12,17,7,45,tzinfo=events.JM)
RSS="""<rss><channel><item>
<title>Dance Night</title><category>Music</category>
<link>https://www.visitjamaica.com/event/dance/999/</link>
<pubDate>Sun, 14 Dec 2025 23:59:59 -0500</pubDate>
<description>&lt;img src="x"&gt;02/01/2027 to 02/02/2027 - Text not for display.</description>
</item></channel></rss>"""
ONE=r"""BEGIN:VEVENT
DTSTART;TZID=America/Jamaica:20261222T200000
DTEND;TZID=America/Jamaica:20261223T013000
UID:10000000-1797744000-1797754000@touchstonelink.com
SUMMARY:CONCERT AT RAIN
 BOW PARK
URL:https://touchstonelink.com/event/concert/
LOCATION:First Street\, Kingston 6\, Jamaica
CATEGORIES:Entertainment Events
DESCRIPTION:Not for display.
END:VEVENT"""
def calendar(*items):
    return 'BEGIN:VCALENDAR\n'+'\n'.join(items)+'\nEND:VCALENDAR'
def both(src):
    return RSS if src=='jtb' else calendar(ONE)
def items(s):return s['sources']['ts']['items']
def parse(*entries):return events.parse('ts',calendar(*entries),NOW.date())
class CalendarTests(unittest.TestCase):
    def test_overnight_and_duplicates(self):
        rows,bad,_=parse(ONE,ONE)
        self.assertEqual((len(rows),bad),(1,0))
        row=rows[0]
        self.assertEqual((row['title'],row['town']),('Concert at Rainbow Park','Kingston'))
        self.assertEqual((row['time'],row['until'],row['end']),('20:00','01:30','2026-12-23'))
        self.assertNotIn('Not for display',str(row))
    def test_dates_not_publication(self):
        e=events.parse('jtb',RSS,NOW.date())[0][0]
        self.assertEqual((e['start'],e['end'],e['time']),('2027-02-01','2027-02-02',''))
        with self.assertRaises(ValueError):events.parse('jtb',RSS.replace('02/01','99/99'),NOW.date())
        self.assertNotIn('description',e)
    def test_explicit_zone_and_all_day(self):
        self.assertEqual(events.when(('DTSTART','20261223T010000Z'))[1],'20:00')
        with self.assertRaises(ValueError):events.when(('DTSTART','20261223T010000'))
        day=ONE.replace(';TZID=America/Jamaica:20261222T200000',';VALUE=DATE:20261222').replace(';TZID=America/Jamaica:20261223T013000',';VALUE=DATE:20261223')
        self.assertEqual(parse(day)[0][0]['end'],'2026-12-22')
    def test_exclusions(self):
        bad=[ONE.replace('Jamaica\nCATEGORIES','Florida\nCATEGORIES'), ONE.replace('https:','http:'),
             ONE.replace('https://touchstonelink.com','https://other.example'),ONE.replace('20261223','20261219'),
             ONE.replace('CONCERT','<img>')]
        self.assertEqual(parse(ONE,*bad)[1],5)
        with self.assertRaises(ValueError):parse(ONE.replace('CONCERT','TICKET PACKAGE'))
        with self.assertRaises(ValueError):events.parse('ts',calendar(ONE),NOW.date()+timedelta(days=10))
    def test_new_date_and_id(self):
        first=parse(ONE)[0][0]
        moved=ONE.replace('20261222','20261224').replace('20261223','20261225').replace('1797','1799')
        second=parse(moved)[0][0]
        self.assertEqual(first['id'],second['id'])
        self.assertNotEqual(first['start'],second['start'])
    def test_withdrawal(self):
        old=events.update({},NOW,both)
        out=events.update(old,NOW+timedelta(hours=1),lambda s: RSS if s=='jtb' else calendar(ONE.replace('SUMMARY:', 'STATUS:CANCELLED\nSUMMARY:')))
        self.assertEqual(out['sources']['ts']['withdrawn'],[items(old)[0]['url']])
        self.assertNotEqual(items(out)[0]['seen'],out['sources']['ts']['checked'])
    def test_failure_and_recovery(self):
        old=events.update({},NOW,both)
        self.assertTrue(events.fresh(old,NOW))
        def fail(src):
            if src=='jtb':return RSS
            raise TimeoutError()
        later=NOW+timedelta(days=1)
        out=events.update(old,later,fail)
        self.assertFalse(events.fresh(out,later))
        self.assertEqual(items(out),items(old))
        self.assertEqual(out['sources']['ts']['checked'],old['attempt'])
        self.assertEqual(out['sources']['jtb']['checked'],out['attempt'])
        self.assertTrue(events.fresh(events.update(out,later,both),later))
        self.assertFalse(items(events.update(old,NOW+timedelta(days=40),fail)))
        altered=copy.deepcopy(old);items(altered)[0]['html']='<img>'
        with self.assertRaises(ValueError):events.validate(altered)

if __name__=='__main__':unittest.main()
