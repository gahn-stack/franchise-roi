# MySpa Franchise ROI Calculator

A standalone web application that helps potential franchise partners evaluate German cities for opening new MySpa locations, calculate return on investment, and compare locations side by side.

**Live**: [franchise-roi-ten.vercel.app](https://franchise-roi-ten.vercel.app)

---

## Features

### Location Scout

- Search 56 German cities by name or postal code
- Interactive Leaflet map with OpenStreetMap tiles
- View population, household income, population density, and state
- See nearby competitor wellness facilities (55 tracked)
- Market fit indicator (High / Medium / Low) based on population and competition density
- Distance to the nearest existing MySpa location

### ROI Calculator

A 3-step wizard that guides users through financial planning:

| Step | Content |
|------|---------|
| **1. Costs** | Rent, renovation, equipment, marketing, staff, insurance, franchise fee |
| **2. Revenue** | Expected visitors, average ticket price, occupancy rates (Y1–Y3), growth rate, F&B uplift |
| **3. Results** | Full metrics dashboard with Chart.js visualizations |

**Key metrics**: Total investment, monthly fixed costs, break-even month, payback period, 3-year net profit, annual ROI

**Sensitivity analysis**: Toggle ±15% confidence bands on the break-even chart to see optimistic and conservative scenarios.

### Location Comparison

- Compare 2–3 cities side by side
- Weighted market score (0–100) based on population, income, competitor density, and MySpa proximity
- Visual score bars with "Best Location" badge
- One-click transition to ROI calculator for any city

### PDF Report

Download a branded A4 report with:

- MySpa navy header with date and city name
- Executive summary table (8 key metrics)
- Investment breakdown table
- 3-year revenue projection table
- Break-even and revenue charts embedded as images
- Legal disclaimer and CTA link to the franchise application form

### Sharing

Share any calculation via URL. The link encodes investment inputs, revenue inputs, and selected city — recipients see identical results instantly.

### Internationalization

Full German and English support. Language preference is persisted in localStorage.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Vue 3.3+ (Composition API, `<script setup>`) |
| Language | TypeScript 5.3 (strict) |
| Build | Vite 5 |
| Styling | Tailwind CSS 4 |
| State | Pinia 2 |
| Router | Vue Router 4 |
| i18n | vue-i18n 9 |
| Maps | Leaflet + OpenStreetMap |
| Charts | Chart.js 4 + vue-chartjs |
| PDF | jsPDF + jspdf-autotable (lazy-loaded) |
| Linting | Biome 2 |

---

## Project Structure

```
src/
├── assets/styles/index.css        # Tailwind + MySpa theme + slider CSS
├── models/                        # TypeScript interfaces
│   ├── Investment.ts
│   ├── Revenue.ts
│   ├── RoiResult.ts
│   ├── Location.ts
│   └── MarketScore.ts
├── utils/                         # Pure functions
│   ├── constants.ts               # Default values
│   ├── formatters.ts              # Currency and number formatting
│   ├── geo.ts                     # Radius filtering, nearest-point search
│   └── pdfGenerator.ts            # Branded PDF generation
├── composables/                   # Business logic
│   ├── useRoiCalculation.ts       # Monthly projections, break-even, ROI
│   ├── useLocationData.ts         # City search, competitors, market fit
│   ├── useShareUrl.ts             # Encode/decode config as URL params
│   └── useMarketScore.ts          # Weighted market scoring
├── stores/                        # Pinia stores
│   ├── wizard.store.ts            # Investment/revenue inputs, step state
│   └── location.store.ts          # Selected city
├── i18n/locales/                  # de.ts, en.ts
├── router/index.ts                # /, /calculator, /comparison
├── components/
│   ├── shared/                    # BaseButton, BaseCard, BaseSlider, InfoTooltip, SvgLogo
│   ├── layout/                    # AppHeader (mobile hamburger), AppFooter
│   ├── location/                  # LocationSearch, LocationMap, LocationCard
│   ├── calculator/                # InvestmentForm, RevenueForm, RoiWizard,
│   │                              # ResultsDashboard, MetricsGrid, BreakEvenChart, RevenueChart
│   └── comparison/                # LocationComparison
└── views/                         # HomeView, CalculatorView, ComparisonView
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Install and Run

```bash
npm install
npm run dev
```

The dev server starts on [http://localhost:5190](http://localhost:5190).

### Build for Production

```bash
npm run build
```

Output is in `dist/`. The build runs type-check + Vite production build.

### Other Commands

```bash
npm run type-check     # vue-tsc strict check
npm run lint           # Biome check
npm run format         # Biome check --write
```

---

## Data Sources

| Data | Source | License |
|------|--------|---------|
| City demographics | [City Population](https://www.citypopulation.de/) (Thomas Brinkhoff) | CC BY 3.0 |
| Coordinates | [Wikidata](https://www.wikidata.org/) | CC BY-SA 3.0 |
| Income data | [Statistisches Bundesamt](https://www.destatis.de/) | DL-DE/BY-2-0 |
| MySpa locations | Internal | — |
| Competitor facilities | Manual compilation | — |

All data is bundled as static JSON — no API calls, no backend.

---

## Deployment

### Vercel (Recommended)

The app is deployed on Vercel with automatic deployments on push to `main`.

```bash
npx vercel --prod
```

### GitLab CI

A `.gitlab-ci.yml` is included, referencing the shared `myspa/cicd` → `vue-frontend.yaml` template used across the MySpa monorepo.

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_FRANCHISE_APPLY_URL` | URL for the franchise application CTA | `https://www.myspa.me/franchise/form` |

Environment files: `.env`, `.env.staging`, `.env.prod`

---

## Architecture Decisions

### Fully Standalone

No connection to MySpa API, database, or existing apps. All data is static JSON in `public/data/`. This ensures the tool works without any backend dependency and can be hosted on any static file server.

### Code Splitting

Route-level lazy loading via dynamic `import()`. Manual chunks in `vite.config.ts`:

| Chunk | Contents | Gzip Size |
|-------|----------|-----------|
| `map` | Leaflet | ~44 KB |
| `charts` | Chart.js, vue-chartjs | ~93 KB |
| `pdf` | jsPDF, jspdf-autotable | ~139 KB |

The PDF chunk is only loaded when the user clicks "Download PDF Report".

### Share URLs

Wizard state is encoded as base64url in a `?config=` query parameter. No server required — the receiving browser decodes and restores the full calculation.

---

## License

Proprietary — MySpa
