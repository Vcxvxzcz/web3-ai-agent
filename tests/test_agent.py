import unittest
from agent import block_report, compare_blocks, parse_feed, scan_feeds


def fake_rpc(url, method, params):
    if method == 'eth_chainId':
        return '0x1'
    return {'number': '0x64', 'hash': '0xabc', 'transactions': ['0xa', '0xb'], 'timestamp': '0x6553f100'}


class ResearchTests(unittest.TestCase):
    def test_block_count(self):
        result = block_report('https://example.org', '100', fake_rpc)
        self.assertEqual(result['height'], 100)
        self.assertEqual(result['transaction_count'], 2)

    def test_wrong_height_rejected(self):
        with self.assertRaises(ValueError):
            block_report('https://example.org', '101', fake_rpc)

    def test_compare(self):
        self.assertTrue(compare_blocks(['https://a.example', 'https://b.example'], call=fake_rpc)['match'])

    def test_compare_mismatch(self):
        def divergent(url, method, params):
            result = fake_rpc(url, method, params)
            if isinstance(result, dict) and url.endswith('b.example'):
                result['hash'] = '0xdef'
            return result
        self.assertFalse(compare_blocks(['https://a.example', 'https://b.example'], call=divergent)['match'])

    def test_feed(self):
        data = b'<rss><channel><item><title>Token launch announced</title><link>https://example.org/news</link></item><item><title>Weather</title></item></channel></rss>'
        result = parse_feed(data, 'https://example.org/feed')
        self.assertEqual(len(result), 1)
        self.assertEqual(result[0]['keywords'], ['token launch'])

    def test_atom(self):
        data = b'<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Airdrop eligibility</title><link href="https://example.org/a"/></entry></feed>'
        self.assertEqual(parse_feed(data, 'test')[0]['link'], 'https://example.org/a')

    def test_feed_failure(self):
        def fail(url):
            raise OSError('unavailable')
        result = scan_feeds(['https://example.org'], fail)
        self.assertEqual(result['status'], 'partial or failed')
        self.assertEqual(len(result['errors']), 1)


if __name__ == '__main__':
    unittest.main()
