"""Offline fixtures for the daily comedy snapshot. Run beside pulse.py."""
import copy
from datetime import datetime, timedelta
import unittest
import comedy as c

now = datetime(2026, 12, 20, 19, 30, tzinfo=c.JM)
channel = next(iter(c.CHANNELS))


def feed(source=channel, when=now, count="123", title="On stage", repeat=False):
    author = f'<author><uri>https://www.youtube.com/channel/{source}</uri></author>'
    entry = f"""<entry>{author}<channelId>{source}</channelId>
      <videoId>{source[-11:]}</videoId><published>{when.isoformat()}</published>
      <title>{title}</title><group><starRating count="{count}"/>
      <statistics views="2400"/></group></entry>"""
    return f'<feed xmlns="urn:atom">{author}{entry * (2 if repeat else 1)}</feed>'.encode()


class DailyComedy(unittest.TestCase):
    def test_only_confirmed_channel(self):
        with self.assertRaises(ValueError):
            c.read_channel(feed(), "unverified", now)

    def test_deduplicate_and_sanitize(self):
        items = c.read_channel(feed(title='&lt;b&gt;', repeat=True, count="-1"),channel,now)
        self.assertEqual(1, len(items))
        self.assertEqual(items[0]["title"], "")
        self.assertEqual(items[0]["views"], 2400)
        self.assertIsNone(items[0]["ratings"])

    def test_window(self):
        self.assertFalse(c.read_channel(feed(when=now-c.WINDOW),channel,now))
        self.assertTrue(c.read_channel(feed(when=now-c.WINDOW+timedelta(seconds=1)),channel,now))
        with self.assertRaises(ValueError):
            c.read_channel(feed(when=now+timedelta(days=1)),channel,now)

    def test_refresh_and_retry(self):
        calls = []
        def load(url):
            source = url[len(c.BASE):]
            calls.append(source)
            return feed(source)
        def partial(url):
            return b'' if url.endswith(channel) else load(url)

        first = c.refresh(now,None,partial)
        self.assertIsNone(first["channels"][channel])
        calls.clear()
        second = c.refresh(now+timedelta(hours=1),first,load)
        self.assertEqual([channel], calls)
        self.assertIsNotNone(second["channels"][channel])
        c.validate(second,now.date())
        calls.clear()
        self.assertEqual(second,c.refresh(now+timedelta(hours=2),second,load))
        self.assertFalse(calls)
        tomorrow = now+timedelta(hours=5)
        latest = c.refresh(tomorrow,second,load)
        self.assertEqual(set(c.CHANNELS),set(calls))
        self.assertEqual(tomorrow.date().isoformat(),latest["day"])
        self.assertEqual(latest,c.refresh(tomorrow+timedelta(days=1),latest,lambda url:b''))

    def test_reject_bad_counts(self):
        data = c.refresh(now,None,lambda url:feed(url[len(c.BASE):]))
        broken = copy.deepcopy(data)
        broken['channels'][channel]['items'][0]['views'] = -1
        with self.assertRaises(ValueError):
            c.validate(broken,now.date())


if __name__ == '__main__':
    unittest.main()
