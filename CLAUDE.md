# CLAUDE.md — franchise-roi

## Project Overview

Standalone public-facing web application for potential MySpa franchise partners. Users can evaluate German cities for opening new MySpa locations, calculate ROI with a financial wizard, compare locations, and generate branded PDF reports.

**Fully standalone** — no connection to MySpa API, database, or existing apps. All data is bundled static JSON.

## Tech Stack

- **Framework**: Vue 3.3+ (Composition API, `<script setup>`)
- **Language**: TypeScript 5.3 (strict)
- **Build**: Vite 5
- **Styling**: Tailwind CSS 4 (via `@tailwindcss/vite`)
- **State**: Pinia 2
- **Router**: Vue Router 4
- **i18n**: vue-i18n 9 (de primary, en secondary)
- **Maps**: Leaflet + OpenStreetMap
- **Charts**: Chart.js 4 + vue-chartjs
- **PDF**: jsPDF + jspdf-autotable (lazy-loaded)
- **Linting**: Biome 2
- **Testing**: Vitest + Vue Test Utils

## Commands

```bash
npm run dev              # Dev server on port 5190
npm run build            # Type-check + production build
npm run build-staging    # Staging build with sourcemaps
npm run build-prod       # Production build
npm run type-check       # vue-tsc strict check
npm run lint             # Biome check
npm run format           # Biome check --write
npm run test             # Vitest run
npm run test:watch       # Vitest watch
```

## Project Structure

```
src/
├── assets/styles/index.css    # Tailwind + MySpa theme + slider CSS
├── models/                    # TypeScript interfaces (Location, Investment, Revenue, RoiResult, MarketScore)
├── utils/                     # Pure functions (formatters, geo, constants, pdfGenerator)
├── composables/               # Business logic (useRoiCalculation, useLocationData, useShareUrl, useMarketScore)
├── stores/                    # Pinia stores (location.store, wizard.store)
├── i18n/locales/              # de.ts, en.ts
├── router/index.ts            # Routes: /, /calculator, /comparison
├── components/
│   ├── shared/                # BaseButton, BaseCard, BaseSlider, InfoTooltip, SvgLogo
│   ├── layout/                # AppHeader (mobile hamburger), AppFooter
│   ├── location/              # LocationSearch, LocationMap, LocationCard
│   ├── calculator/            # InvestmentForm, RevenueForm, RoiWizard, ResultsDashboard, MetricsGrid, BreakEvenChart, RevenueChart
│   └── comparison/            # LocationComparison
└── views/                     # HomeView, CalculatorView, ComparisonView
```

## Routes

| Path | View | Description |
|------|------|-------------|
| `/` | HomeView | City search, map, market fit indicator |
| `/calculator` | CalculatorView | 3-step ROI wizard (investment → revenue → results) |
| `/comparison` | ComparisonView | Side-by-side city comparison (2-3 cities) |

## Key Types

```typescript
// src/models/Investment.ts
interface InvestmentInputs {
  rentMonthly: number; renovation: number; equipment: number;
  marketingLaunch: number; staffCount: number; staffCostMonthly: number;
  insuranceMiscMonthly: number; franchiseFee: number;
}

// src/models/Revenue.ts
interface RevenueInputs {
  visitorsPerMonth: number; averageTicket: number;
  occupancyRateYear1: number; occupancyRateYear2: number; occupancyRateYear3: number;
  monthlyGrowthRate: number; fbUpliftPercent: number;
}

// src/models/RoiResult.ts
interface RoiMetrics {
  totalInvestment: number; monthlyFixedCosts: number;
  monthlyRevenueYear1Avg: number; monthlyProfitYear1Avg: number;
  breakEvenMonth: number | null; paybackPeriodMonths: number | null;
  threeYearNetProfit: number; threeYearROI: number; annualROI: number;
}
interface MonthlyProjection {
  month: number; revenue: number; costs: number;
  profit: number; cumulativeProfit: number;
}
```

## Conventions

- **No `<style>` blocks** — Tailwind only
- **No `as any` or `@ts-ignore`** — TypeScript strict
- **All imports use `@/` path alias**
- **Informal German with capital D** ("Du", "Dich", "Dir", "Deine")
- **Default locale**: German (`de`)
- **Colors**: myspa-navy (#1c2b6e), myspa-blue (#2563eb), myspa-green (#10b981), myspa-amber (#f59e0b), myspa-red (#ef4444)
- **Apply URL**: `https://www.myspa.me/franchise/form`

## Data Sources

- `public/data/demographics.json` — 56 German cities (CityPopulation, CC BY 3.0)
- `public/data/locations.json` — 6 MySpa locations
- `public/data/competitors.json` — 55 competitor wellness facilities

## i18n

German is the primary language. All new UI text must be added to both `src/i18n/locales/de.ts` and `src/i18n/locales/en.ts`. Use `t('key.path')` from `useI18n()`.

## Code Splitting

Route-level lazy loading via dynamic `import()`. Manual chunks in `vite.config.ts`:
- `map` → leaflet
- `charts` → chart.js, vue-chartjs
- `pdf` → jspdf, jspdf-autotable
