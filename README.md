# Satori · Quote Builder

Internal pricing & quoting tool for Satori. Build a quote from study volume →
modality mix → use cases → plan tier & discounts, and copy the formatted quote text.

Built with **React 18** + **Vite**. The UI component (`src/SatoriQuoteTool.jsx`) is
fully self-contained — it injects its own design tokens (Satori brand palette),
loads the Geist / Geist Mono fonts, and embeds the logo. No CSS imports needed.

## Getting started

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
```

## Production build

```bash
npm run build    # outputs static files to dist/
npm run preview  # serve the production build locally
```

## Tests

```bash
npm test         # node regression.js
```

`regression.js` does two things:

1. **Pricing cases** — 9 scenarios (spreadsheet baseline, curve interpolation,
   fee-waiver boundaries, each plan tier) checked against expected dollar values.
2. **Source sync** — parses `src/SatoriQuoteTool.jsx` and asserts its credit curve,
   plan multipliers, rounding, discount rule, and fee thresholds still match what
   the tests assume. If someone edits a constant in the component, this fails loudly.

Deploy the contents of `dist/` to any static host (Vercel, Netlify, S3, an internal
nginx, etc.).

## Project structure

```
satori-quote-tool/
├── index.html                 # Vite entry — mounts #root
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx               # React root → renders <QuoteTool />
    └── SatoriQuoteTool.jsx    # the entire app: pricing logic + UI + theme
```

## Where the logic lives

All pricing is in `src/SatoriQuoteTool.jsx`:

- `CREDIT_CURVE` / `getCrPrice()` — volume-based credit pricing
- `PLANS` — Infinite Insights™ + Adaptive Access tiers & multipliers
- `MOD_PCT` — modality benchmark distribution
- `USE_CASES` — the 35-item catalog (CAT#, modality, output class, credits)
- the `QuoteTool` component derives credits, plan amount, discounts,
  component fees, and the grand total, and renders the copyable quote.

## Customizing the look

The brand tokens are defined once at the top of `SatoriQuoteTool.jsx`
(`SATORI_THEME_CSS`, scoped to `.satori-quote-tool`). Edit the values there —
accent color, surfaces, radii, fonts — to retheme the whole tool.
