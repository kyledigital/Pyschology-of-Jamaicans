"""Offline fixtures deliberately use small fictitious counts."""
import io
import unittest
from contextlib import redirect_stdout
from datetime import date
from unittest.mock import patch
import tourism as t

DAY = date(2027, 3, 10)
INFO = dict(year=2027, through=2, published="2027-03-06",
            url="https://www.jtbonline.org/download/summary-monthly/?wpdmdl=77777")
HEAD = "Visitor Arrivals Stopover Cruise 2026 2026/25 2027 2027/26 2026 2027 2026 2027 "
JAN = "January 150 200 33.3% 110 150 36.4% 260 350 34.6% "
TABLE = HEAD + JAN + "February 90 98 8.9% 20 10 -50.0% 110 108 -1.8% Jan.-Feb. 240 298 130 160 370 458"
ROW = ('<tr><a class="package-title">Summary of February 2027 Visitor Arrivals</a>'
       '<td class="__dt_update_date">March 6, 2027</td><a data-downloadurl="' + INFO["url"] + '"></a></tr>')
ARTICLE = ('<time class="date-of-story">March 7, 2027</time><p>From January to February 2027, '
           'Jamaica welcomed nearly 0.64 million visitors and generated US$0.73 billion in earnings.</p>')
LINK = "https://jis.gov.jm/example-report/"


class TourismTests(unittest.TestCase):
    def test_directory(self):
        self.assertEqual(t.catalogue(ROW,DAY)[(2027,2)],INFO)
        for bad in (ROW.replace('jtbonline.org','example.org'), ROW.replace('March 6','March 20'), ''):
            with self.assertRaises(ValueError):
                t.catalogue(bad,DAY)

    def test_year_turnover(self):
        old = dict(board=dict(year=2026,through=11),prior={"year":2025})
        with patch.object(t,'read',return_value=ROW.encode()), patch.object(t,'table_pdf',return_value=INFO):
            self.assertIsNone(t.board_update(old,DAY)["prior"])
            with self.assertRaises(ValueError):
                t.board_update(dict(board=dict(year=2027,through=3)),DAY)

    def test_paired_rows(self):
        self.assertEqual(t.parse_table(INFO,TABLE)["months"],[[150,200,110,150],[90,98,20,10]])
        jan = t.parse_table({**INFO,"through":1}, HEAD + JAN.replace("260 350","270 260 350"))
        self.assertEqual(jan["months"][0],[150,200,110,150])

    def test_bad_totals_and_swapped_years(self):
        for bad in (TABLE.replace("260","251"), TABLE.replace("370 458","371 458"),
                    TABLE.replace("370 458","371 458").replace("240","241"),
                    TABLE.replace("February",""), TABLE.replace("2026 2027","2027 2026")):
            with self.assertRaises(ValueError):
                t.parse_table(INFO,bad)

    def test_national_period(self):
        item = t.bulletin(LINK, ARTICLE, DAY)
        self.assertEqual((item["year"],item["through"],item["arrivals"],item["usdM"]),(2027,2,640000,730))
        self.assertTrue(item['nearly'])
        for bad in ("forecast", "expected", "cruise", "winter", "projected", "scheduled"):
            self.assertIsNone(t.bulletin(LINK,ARTICLE.replace("visitors",bad+" visitors"), DAY))
        for bad in ("Barbados welcomed","Kingston welcomed","Jamaica will have welcomed"):
            self.assertIsNone(t.bulletin(LINK,ARTICLE.replace("Jamaica welcomed",bad),DAY))
        self.assertIsNone(t.bulletin(LINK,ARTICLE.replace("February","October"),DAY))
        self.assertIsNone(t.bulletin(LINK,ARTICLE.replace("US$","J$"),DAY))
        self.assertIsNone(t.bulletin(LINK,ARTICLE.replace("February 2027","February 4, 2027"),DAY))

    def test_quarter_is_not_year_to_date(self):
        story = ('<time class="date-of-story">August 7, 2026</time>'
                 '<p>The Planning Institute of Jamaica compared the April to June 2026 quarter '
                 'with the corresponding period in 2025.</p><p>There was a 14 per cent decline '
                 'in visitor expenditure, which fell to US$710 million.</p>')
        item = t.bulletin(LINK,story,DAY)
        self.assertEqual((item['start'],item['through'],item['change'],item['usdM']),(4,6,-14,710))
        for bad in (story.replace("April","January"), story.replace("2025","2024"),
                    story.replace("a 14","a projected 14")):
            self.assertIsNone(t.bulletin(LINK,bad,DAY))

    def test_feed_boundary(self):
        feed = "<rss><channel><item><link>"+LINK+"?extra=ignore</link></item></channel></rss>"
        self.assertEqual(t.news_links(feed),[LINK])
        with self.assertRaises(ValueError):
            t.news_links(feed.replace("jis.gov.jm","example.org"))

    def test_one_source_down_keeps_original_date(self):
        old = dict(version=1,prior=None,board=t.parse_table(INFO,TABLE),boardChecked="2027-03-09",
                   newsChecked="2027-03-09",bulletins=[t.bulletin(LINK,ARTICLE,DAY)])
        failed = []
        with patch.object(t,"board_update",return_value=dict(boardChecked="2027-03-10")), \
             patch.object(t,"news_update",side_effect=TimeoutError), redirect_stdout(io.StringIO()):
            result = t.update(old,DAY,failed)
        self.assertEqual(failed,["JIS"])
        self.assertEqual(result,{**old,"boardChecked":"2027-03-10"})

if __name__ == "__main__":
    unittest.main()
