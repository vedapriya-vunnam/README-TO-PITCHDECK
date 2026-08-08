# Ledger & Deck — README → Pitch Deck (Frontend)

Frontend for **Problem Statement 1: README-to-Pitch Deck Generator** (BlockHack Hackathon).

Paste or upload a project README, and the app walks through the required flow:
generate request → **HTTP 402 Payment Required** → Algorand payment authorization →
retried request → generated pitch deck preview.

## Run it

```bash
npm install
npm run dev
```

Open the printed local URL (default `http://localhost:5173`).

```bash
npm run build     # production build to /dist
npm run preview   # preview the production build
```

## Structure

```
src/
  App.jsx                 orchestrates the generate → 402 → pay → deck state machine
  components/
    Header.jsx             brand bar + endpoint status pill
    InputPanel.jsx          README paste / file upload + "Generate" CTA
    LedgerReceipt.jsx       live step log (the "receipt" of the request lifecycle)
    PaymentStamp.jsx        HTTP 402 challenge / authorization stamp visual
    DeckPreview.jsx         generated slide carousel
  lib/
    x402Client.js           client-side flow — see below
  styles.css                 all component styling (design tokens in index.css)
```

## Wiring up the real backend

Everything in `src/lib/x402Client.js` is mocked with `setTimeout` so the UI is fully
demoable without a server. Each function that needs a real network call is marked
`// REAL:` inline. In short, your backend needs to:

1. `POST /api/generate-deck` — accepts the README text. If unpaid, respond
   `402 Payment Required` with a JSON challenge (`amount`, `asset`, `network`, `payTo`, `memo`)
   per the **x402** protocol.
2. The client authorizes an Algorand payment (via a wallet such as Pera Wallet /
   WalletConnect) for that challenge and obtains a transaction proof.
3. The client retries `POST /api/generate-deck` with an `X-PAYMENT` header (or
   equivalent) carrying the proof.
4. Your server verifies the payment on-chain, then runs the actual
   README → pitch deck generation (LLM call) and returns the deck JSON in the shape
   produced by `buildDeckFromReadme()` in `x402Client.js`:

```json
{
  "title": "string",
  "tagline": "string",
  "slides": [
    { "kind": "title", "heading": "string", "body": "string" },
    { "kind": "problem", "heading": "string", "bullets": ["string"] }
  ]
}
```

Swap `requestDeckGeneration`, `authorizePayment`, and `fetchGeneratedDeck` in
`x402Client.js` for real `fetch` / wallet SDK calls and the rest of the UI needs no changes.

## Design notes

- Palette: deep ledger-navy background, aged paper card surfaces, amber for the
  payment/stamp moments, teal for authorized/success states.
- Type: Fraunces (display), IBM Plex Mono (protocol/technical detail), Inter (body).
- Signature elements: the **ledger receipt** (prints each protocol step live) and the
  **rubber stamp** (visualizes the 402 challenge, then flips to "authorized" once the
  mock Algorand payment confirms).
