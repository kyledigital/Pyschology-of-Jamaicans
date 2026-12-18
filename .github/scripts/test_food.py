"""Offline regression tests. Fixture values stay out of the published snapshot."""
import io
import json
import unittest
from contextlib import redirect_stdout
from datetime import date, timedelta
import food

class PriceTests(unittest.TestCase):
    def test_dates_and_currency(self):
        day = date(2026,12,17)
        msg = ' '.join(f'{code} Buying Rate 155.3004; {code} Selling 160.33' for code in food.CODES)
        rss = f'<rss><channel><title>Bank of Jamaica</title><item><title>Daily Rates for {day}</title><description>{msg}</description></item></channel></rss>'.encode()
        self.assertEqual(food.from_rss(rss,day)['buy']['GBP'],155.3004)
        self.assertRaises(ValueError,food.from_rss,rss,day-timedelta(days=1))
        for bad in (rss.replace(b'GBP',b'USD'),rss.replace(b'CAD',b'AUD'),rss.replace(b'155.',b'165.')):
            self.assertRaises(ValueError,food.from_rss,bad,day)

    def test_pack_and_stock(self):
        _,sku,name = food.PICKS['oats400']
        row = {'@type':'Product','name':name,'sku':sku,'offers':{'@type':'Offer','priceCurrency':'JMD','price':'367.50','availability':'https://schema.org/InStock'}}
        def read():
            return food.retail(('<script type="application/ld+json">'+json.dumps(row)+'</script>').encode(),'oats400')
        self.assertEqual(read(),36750)
        row['offers']['availability']='https://schema.org/OutOfStock'
        self.assertIsNone(read())
        row['offers']['priceCurrency']='USD'
        self.assertRaises(ValueError,read)
        row['offers']['priceCurrency']='JMD'
        row['name']='Foska Oats 225g'
        self.assertRaises(ValueError,read)

    def test_duplicate_and_missing(self):
        history = [['2026-02-01',10000]]
        self.assertEqual(food.add_price(history,'2026-02-01',9500),[['2026-02-01',9500]])
        self.assertIsNone(food.add_price(history,'2026-02-02',None)[-1][1])
        self.assertRaises(ValueError,food.add_price,history,'2026-02-02',99999)

    def test_push_rechecks_existing_day_and_deduplicates(self):
        old=json.loads(food.FILE.read_text(encoding='utf8'))
        day=date.fromisoformat(old['checks']['online']['attempt'])
        for record in old['online'].values():
            record.update(ok=True,checked=day.isoformat(),history=[[day.isoformat(),32000]])
        calls=[]
        def listing(url,*args):
            key=next(k for k in food.PICKS if food.source(k)==url)
            calls.append(key)
            _,sku,name=food.PICKS[key]
            body={'@type':'Product','name':name,'sku':sku,'offers':{'@type':'Offer','priceCurrency':'JMD','price':'325.75','availability':'https://schema.org/InStock','url':url}}
            if key=='jos-oats':
                body={'@graph':[body]}
            return ('<script type="application/ld+json">'+json.dumps(body)+'</script>').encode()
        with redirect_stdout(io.StringIO()):
            food.build(old,day,listing,lambda x:None)
            self.assertEqual(calls,[])
            fresh=food.build(old,day,listing,lambda x:None,recheck=True)
        self.assertCountEqual(calls,food.PICKS.keys())
        self.assertTrue(fresh['checks']['online']['ok'])
        for record in fresh['online'].values():
            self.assertEqual(record['history'],[[day.isoformat(),32575]])

    def test_outage_does_not_refresh_observations(self):
        old=json.loads(food.FILE.read_text(encoding='utf8'))
        day=max(date.fromisoformat(c['attempt']) for c in old['checks'].values())+timedelta(days=1)
        def failure(*args):
            raise OSError()
        with redirect_stdout(io.StringIO()):
            next_data=food.build(old,day,failure,lambda x:None)
        food.validate(next_data)
        for key in ('reports','fx'):
            self.assertEqual(next_data[key],old[key])
        for key in old['online']:
            self.assertEqual(next_data['online'][key]['history'],old['online'][key]['history'])
        self.assertFalse(any(c['ok'] for c in next_data['checks'].values()))

if __name__=='__main__':
    unittest.main()
