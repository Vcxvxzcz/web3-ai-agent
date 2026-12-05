# Web3 Research Agent

An early-stage, read-only blockchain research toolkit. The goal is to turn public blockchain data and official announcements into evidence-based research, rather than relying on rumors about token launches and airdrops.

## Working prototype (v0.1)

- Query an EVM block by exact height and count its transactions using JSON-RPC.
- Compare block hashes, chain IDs, transaction counts and timestamps across two RPC endpoints.
- Scan user-selected official RSS/Atom feeds for airdrop, eligibility, snapshot and token-generation announcements.
- Produce structured JSON with source URLs and explicit errors; keyword matches are not treated as confirmation.
- Use the interactive project website (`index.html`) for a read-only block lookup in a browser.

No wallet connections, account credentials, transaction signing or trading are required. The initial version uses deterministic rules, not a language model. Grok integration is planned, not implemented.

## Quick start

Python 3.10+; standard library only.

```sh
python agent.py block latest
python agent.py block 20000000 --compare-rpc https://eth.llamarpc.com
python agent.py scan https://YOUR-OFFICIAL-FEED-URL
python -m unittest discover -s tests -v
```

Replace the feed placeholder with a real official RSS/Atom URL. Public RPCs and feeds may be unavailable, rate-limited or blocked by browser CORS. The program reports failures rather than inventing values. Two agreeing RPCs provide corroboration but do not prove provider independence. This prototype supports EVM chains, not Bittensor/Substrate.

## Project website

Open `index.html` locally or publish the repository's root directory with GitHub Pages. The website makes a public RPC request only when the user chooses to run a lookup.

## Roadmap

- Add opt-in Grok API summarization with linked evidence and explicit uncertainty.
- Add Substrate/Bittensor data verification and additional official sources.
- Add scheduled source checks, deduplication, and user-approved notifications.
- Explore read-only wallet integration with clear permission boundaries.

## Validation

Seven automated tests cover block counts, incorrect heights, agreeing/disagreeing RPC responses, RSS/Atom parsing and feed failures. Tests use synthetic fixtures, not live network evidence. Live endpoint availability is not guaranteed.

This is an early prototype prepared with AI assistance, not a production service or investment recommendation.
