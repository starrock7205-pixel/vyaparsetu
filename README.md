# VyaparSetu

**Multilingual B2B MSME Trade Engine · Hybrid Dense+Sparse Semantic Matching across Telugu, Hindi & English**

Try the [live GitHub Pages app](https://starrock7205-pixel.github.io/vyaparsetu/). The browser app is static, keyless, and usable without an external server: search, matching, filters, shortlists, and GST invoice previews run locally.

## What the browser app does

- Matches a sample catalog of Indian MSME suppliers against live queries in English, Telugu, and Hindi.
- Combines a curated cross-language concept index and character n-gram similarity (dense local signals) with exact term coverage, city, and category matches (sparse signals). This is a deterministic local matcher, not a claim that the browser is running a BGE or Gemma model.
- Includes one-click searches for “Mirchi cold storage Guntur”, “తెలుగు పత్తి మిల్లులు”, and “सूरत टेक्सटाइल होलसेल”, plus optional Web Speech API voice input when the browser supports it.
- Filters by category, city, and minimum order quantity; saves shortlists, buyer details, and draft invoice previews in browser `localStorage`.
- Calculates an illustrative GST split for same-state orders or IGST for interstate orders. Supplier records and GSTINs are sample data; previews are not tax filings or issued invoices.

Searches and trade desk data stay in the browser. The Pages bundle makes no API calls and loads no third-party assets. Clearing local data removes the app's stored preferences and drafts.

## Develop and test

No package install or build step is required. Serve the `docs/` directory with any static file server for local browser testing, or open `docs/index.html` directly. Matching and GST calculations use only browser-native JavaScript.

Run the focused engine tests with Node.js:

```bash
node --test tests/engine.test.js
```

## GitHub Pages deployment

`.github/workflows/pages.yml` tests the local engine, assembles `docs/index.html`, `docs/engine.js`, and `docs/app.js` into `_site`, then deploys that static artifact with GitHub Pages Actions. The workflow is triggered on pushes to `main` or manually. Set the repository's Pages build source to **GitHub Actions**.

## Optional Python SIE prototype

The original Python cases A–E and `sie_client.py` remain as a separate prototype. The browser app does not import or call them. To run the deterministic Python demo, use Python 3.10+:

```bash
python3 run_demo.py --pretty
```

The Python runner defaults to its mock backend and needs no API key. Live SIE calls are an optional, separate integration configured with `SIE_BACKEND=sie` and a private `SIE_API_KEY`; do not add a key to the static site or commit one to this repository.

*VyaparSetu · Calm AI for messy Indian commerce*
