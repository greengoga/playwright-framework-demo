# Playwright E2E framework — demo project

[![E2E tests](https://github.com/greengoga/playwright-framework-demo/actions/workflows/e2e.yml/badge.svg)](https://github.com/greengoga/playwright-framework-demo/actions/workflows/e2e.yml)
**Live Allure report:** https://greengoga.github.io/playwright-framework-demo/

A small but production-shaped test framework for a real, live web app:
[¿Llega a Canarias?](https://greengoga.github.io/llega-a-canarias/), a calculator of import taxes on
online purchases shipped to the Canary Islands. It is the setup I deliver to clients, shown on a site I own.

## What it shows

| Area | How |
|---|---|
| Page Object Model | `src/pages/` – one class per page, shared layout in `BasePage` |
| Data-driven tests | `src/data/purchases.ts` – 8 tax cases with expected totals worked out by hand from official rules (boundary values €150 / €150.01 included) |
| Functional UI | calculator, shareable URLs, shop search and filters, every shop page discovered from the sitemap |
| API-level checks | `robots.txt`, `sitemap.xml`, every URL in the sitemap returns 200, custom 404 |
| SEO | unique titles, meta descriptions, canonical URLs |
| Accessibility | axe-core, WCAG 2.1 A/AA, fails on serious/critical issues |
| Cross-device | desktop Chrome + Pixel 7 emulation |
| Reporting | Allure 3 (no Java needed), Playwright HTML report, traces/videos on failure |
| CI/CD | GitHub Actions: on push, on PRs, daily against production, manual run against any URL; report published to GitHub Pages |

**64 tests, ~40 s locally.** The suite found a real defect on its first run: the legal page's meta
description was too short for search snippets. It was fixed in the site.

## Run it

```bash
npm install
npx playwright install chromium
npm test                      # against production
npm run test:smoke            # only @smoke tests
BASE_URL=http://localhost:8000/llega-a-canarias/ npm test   # any environment
npm run report:allure && npx allure open allure-report
```

## Structure

```
src/pages/      BasePage, CalculatorPage, ShopDirectoryPage, ShopPage
src/data/       test data (expected values are an independent oracle)
tests/          calculator, directory, shop-pages, seo-a11y specs
.github/        CI workflow
```

Author: Oleg Gogol — QA Automation Engineer · [LinkedIn](https://linkedin.com/in/o-gogol)
