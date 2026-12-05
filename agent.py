#!/usr/bin/env python3
"""Read-only blockchain and announcement research utilities."""
import argparse
import json
import re
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from xml.etree import ElementTree as ET

DEFAULT_RPC = 'https://ethereum-rpc.publicnode.com'
KEYWORDS = ('airdrop', 'token generation', 'tge', 'eligibility', 'snapshot', 'token launch', 'claim')


def request(url, payload=None):
    if not url.startswith('https://'):
        raise ValueError('Only HTTPS endpoints are supported')
    req = urllib.request.Request(url, data=None if payload is None else json.dumps(payload).encode(), headers={'User-Agent': 'Web3ResearchAgent/0.1', 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=20) as response:
        data = response.read(2_000_001)
    if len(data) > 2_000_000:
        raise ValueError('Response exceeds size limit')
    return data


def rpc(url, method, params):
    data = json.loads(request(url, {'jsonrpc': '2.0', 'id': 1, 'method': method, 'params': params}))
    if data.get('error') or 'result' not in data:
        raise ValueError('RPC error: ' + str(data.get('error', 'missing result')))
    return data['result']


def block_report(url, height='latest', call=rpc):
    tag = height if height in ('latest', 'safe', 'finalized') else hex(int(height))
    chain = int(call(url, 'eth_chainId', []), 16)
    block = call(url, 'eth_getBlockByNumber', [tag, False])
    if not block:
        raise ValueError('Block not found')
    actual = int(block['number'], 16)
    if tag.startswith('0x') and actual != int(tag, 16):
        raise ValueError('RPC returned a different block height')
    return {'chain_id': chain, 'height': actual, 'hash': block['hash'], 'transaction_count': len(block['transactions']), 'timestamp_utc': datetime.fromtimestamp(int(block['timestamp'], 16), timezone.utc).isoformat(), 'source': url, 'status': 'reported by one RPC; not independently corroborated'}


def compare_blocks(urls, height='latest', call=rpc):
    first = block_report(urls[0], height, call)
    other = block_report(urls[1], str(first['height']), call)
    fields = ('chain_id', 'height', 'hash', 'transaction_count', 'timestamp_utc')
    return {'reports': [first, other], 'match': all(first[k] == other[k] for k in fields), 'status': 'two endpoint responses agree' if all(first[k] == other[k] for k in fields) else 'mismatch: investigate before relying on result'}


def parse_feed(data, source):
    root = ET.fromstring(data)
    output = []
    for entry in root.iter():
        if entry.tag.split('}')[-1] not in ('item', 'entry'):
            continue
        def field(*names):
            for child in entry:
                if child.tag.split('}')[-1] in names:
                    return ''.join(child.itertext()).strip() or child.get('href', '')
            return ''
        title, summary = field('title'), field('description', 'summary', 'content')
        matches = [k for k in KEYWORDS if re.search(r'\b' + re.escape(k) + r'\b', title + ' ' + summary, re.I)]
        if matches:
            output.append({'title': title, 'link': field('link'), 'published': field('pubDate', 'published', 'updated'), 'keywords': matches, 'source': source, 'status': 'keyword match; verify original announcement'})
    return output


def scan_feeds(urls, fetch=request):
    findings, errors = [], []
    for url in urls:
        try:
            findings.extend(parse_feed(fetch(url), url))
        except (OSError, ValueError, ET.ParseError) as exc:
            errors.append({'source': url, 'error': str(exc)})
    return {'checked_at_utc': datetime.now(timezone.utc).isoformat(), 'findings': findings, 'errors': errors, 'status': 'partial or failed' if errors else 'completed'}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='command', required=True)
    b = sub.add_parser('block'); b.add_argument('height', nargs='?', default='latest'); b.add_argument('--rpc', default=DEFAULT_RPC); b.add_argument('--compare-rpc')
    f = sub.add_parser('scan'); f.add_argument('urls', nargs='+', help='Official RSS or Atom feed URLs')
    args = parser.parse_args()
    try:
        if args.command == 'block':
            result = compare_blocks([args.rpc, args.compare_rpc], args.height) if args.compare_rpc else block_report(args.rpc, args.height)
        else:
            result = scan_feeds(args.urls)
        print(json.dumps(result, indent=2, ensure_ascii=False))
        return 1 if result.get('errors') or result.get('match') is False else 0
    except (ValueError, OSError, KeyError, TypeError) as exc:
        print('Research failed: ' + str(exc), file=sys.stderr)
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
