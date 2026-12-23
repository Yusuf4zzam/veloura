# Veloura

A premium fashion e-commerce storefront, built as a production-quality **frontend** portfolio project.
Browse a 40-piece catalogue, filter and sort it, build a bag, save a wishlist, check out in five steps
and review your orders in a demo account.

> **This is a demo.** There is no real backend and no real payment. The API is a mock that runs in the
> browser, accounts are simulated, and every product, person, address and order is fictional. Nothing
> you enter leaves your browser, and card details are never stored (see [Demo payments](#demo-payments)).

## Screenshots

Full-page captures of the production build, taken with Playwright using the demo account, a populated
bag with a promo code and a placed order. Regenerate them with `npm run build && npm run screenshots`.

### Desktop (1440 px)

| Home | Shop |
| --- | --- |
| [![Home page on desktop](docs/screenshots/home-desktop.png)](docs/screenshots/home-desktop.png) | [![Shop with knitwear and outerwear filters on desktop](docs/screenshots/shop-desktop.png)](docs/screenshots/shop-desktop.png) |
| **Product** | **Wishlist** |
| [![Product page on desktop](docs/screenshots/product-desktop.png)](docs/screenshots/product-desktop.png) | [![Wishlist with five saved pieces on desktop](docs/screenshots/wishlist-desktop.png)](docs/screenshots/wishlist-desktop.png) |
| **Bag** | **Checkout (review step)** |
| [![Bag with a promo code applied on desktop](docs/screenshots/cart-desktop.png)](docs/screenshots/cart-desktop.png) | [![Checkout review step on desktop](docs/screenshots/checkout-desktop.png)](docs/screenshots/checkout-desktop.png) |
| **Order confirmation** | **Account: order history** |
| [![Order confirmation on desktop](docs/screenshots/order-confirmation-desktop.png)](docs/screenshots/order-confirmation-desktop.png) | [![Account order history on desktop](docs/screenshots/account-orders-desktop.png)](docs/screenshots/account-orders-desktop.png) |

### Mobile (390 px)

| Home | Shop | Product | Bag | Checkout |
| --- | --- | --- | --- | --- |
| [![Home page on mobile](docs/screenshots/home-mobile.png)](docs/screenshots/home-mobile.png) | [![Shop on mobile](docs/screenshots/shop-mobile.png)](docs/screenshots/shop-mobile.png) | [![Product page on mobile](docs/screenshots/product-mobile.png)](docs/screenshots/product-mobile.png) | [![Bag on mobile](docs/screenshots/cart-mobile.png)](docs/screenshots/cart-mobile.png) | [![Checkout review step on mobile](docs/screenshots/checkout-mobile.png)](docs/screenshots/checkout-mobile.png) |

## Features

- **Home**: announcement bar, mega-menu navigation, hero, new arrivals, featured collections, best sellers,
  editorial campaign, brand story, newsletter sign-up, footer.
- **Shop**: product grid, category navigation, filters (category, size, colour, price range, availability),
  five sort orders, active-filter chips, clear all, result count, pagination, mobile filter drawer.
  Filter state lives in the URL, so every view can be shared, reloaded and navigated with the back button.
- **Product page**: image gallery with thumbnails and swipe, price and discount, colour and size selection,
  size guide dialog, per-size stock and low-stock messaging, quantity stepper, add to bag, wishlist,
  shipping and returns, reviews, related products, recently viewed. JSON-LD product data.
- **Bag**: slide-over drawer and a full page. Each size/colour is its own line, quantity limits follow stock,
  promo codes, free-shipping progress, shipping estimate. Persists across reloads.
- **Wishlist**: page, move to bag (with size selection), count in the header, persisted.
- **Checkout**: contact, shipping, delivery, payment (cash on delivery or demo card), review, confirmation.
  React Hook Form + Zod validation per step, data kept between steps, order summary always visible on desktop,
  direct navigation to later steps is guarded. Orders get a unique number and are saved locally.
- **Search**: overlay (also opened with `/`) with suggested and recent searches, live results, keyboard
  navigation, no-results state, plus a results page.
- **Demo account**: sign in, register, overview, editable profile, order history with pagination, order detail,
  sign out. Authentication is **simulated** (see [Limitations](#known-limitations)).
- **Demo tools** (footer): switch network speed, simulate API failures, reset all demo data.

## Tech stack

| Area | Choice |
| --- | --- |
| UI | React 19, TypeScript (strict), Vite 7 |
| Styling | Tailwind CSS 4, shadcn/ui-style components on Radix primitives (Select, Checkbox, Radio Group, Switch, Accordion, Collapsible, Tooltip, Dropdown Menu, Dialog, Alert Dialog, Sheet), `class-variance-authority` |
| Routing | React Router 7 (data router, every page lazy-loaded) |
| Server state | TanStack Query 5 |
| Client state | Zustand 5 (cart, wishlist, checkout draft, recent searches), `persist` middleware |
| Forms | React Hook Form 7 + Zod 4 |
| Mock API | MSW 2 (service worker) |
| Unit and component tests | Vitest 4, React Testing Library, user-event |
| End-to-end tests | Playwright (Chromium via installed Chrome, Firefox, mobile Chrome emulation) + axe-core |
| Type | Bodoni Moda (display), Instrument Sans (text), self-hosted via Fontsource |

## Getting started

Requires **Node 22** (22.12 or newer; `engines` and `.nvmrc` both pin the 22 line).

```bash
npm install
npm run dev
```

Open the address Vite prints (http://127.0.0.1:5173 by default).

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build on port 4173 |
| `npm run typecheck` | TypeScript project check |
| `npm run lint` | ESLint (including `jsx-a11y` and React Hooks rules) |
| `npm test` | Unit and component tests (Vitest) |
| `npm run e2e` | End-to-end tests (Playwright). Builds the app and serves it with `vite preview` |
| `npm run images` | Re-download and re-process the photography (see [Images](#images-and-attribution)) |
| `npm run og-image` | Regenerate `public/og-image.jpg` |
| `npm run screenshots` | Regenerate `docs/screenshots/` from a production build (run `npm run build` first) |

End-to-end tests need browsers: `npx playwright install firefox` (and `chromium`, or have Google Chrome
installed; the config uses the `chrome` channel). To run them against a server that is already running,
set `PW_BASE_URL`, for example `PW_BASE_URL=http://127.0.0.1:5173 npm run e2e`.

## Demo data

**Demo account** (fictional, seeded with four past orders):

| Email | Password |
| --- | --- |
| `demo@veloura.test` | `Veloura!2025` |

You can also register your own account; it is stored in your browser only.

**Promo codes**

| Code | Effect |
| --- | --- |
| `WELCOME10` | 10% off |
| `VELOURA15` | 15% off orders over $150 |
| `LOYAL20` | $20 off orders over $100 |
| `FREESHIP` | Free delivery on any method |
| `SUMMER25` | Expired, to show the error state |

Standard delivery is free over $200.

### Demo payments

There is no payment gateway. Choose **Cash on delivery**, or the **demo card** form, which validates the
number with the Luhn check:

- `4242 4242 4242 4242` succeeds (any future expiry, any 3-digit code).
- `4000 0000 0000 0002` is declined, to demonstrate the error state.

Card number, name, expiry and security code are held in memory only. They are excluded from persisted
state, never written to `localStorage` or `sessionStorage`, and never sent anywhere (an end-to-end test
checks this). The mock API only receives the card brand and last four digits.

## Architecture

```
src/
  app/          entry point, providers, router (code-split routes)
  features/     one folder per domain, each with its own components, hooks, state and tests
    catalog/    products, filtering/sorting/search domain logic, shop and product pages
    cart/       cart domain (variants, limits, promo, shipping, totals), store, drawer, page
    wishlist/   store, button, page
    checkout/   zod schemas, step guards, steps, summary, confirmation
    search/     overlay, results page, recent searches
    account/    simulated auth, profile, order pages
    orders/     shared order types and presentation
    home/ content/ demo/
  mocks/        MSW handlers, seed data, in-browser "database"
  shared/       design-system components (ui/), layout, hooks, utilities
e2e/            Playwright specs
scripts/        image pipeline, Open Graph image
```

Decisions worth knowing about:

- **Pure domain logic, thin UI.** Filtering, sorting, search ranking, cart maths, promo validation and
  checkout step guards are pure functions with unit tests. Components stay mostly presentational.
- **Money is integer cents** everywhere, formatted only at the edge.
- **One source of truth for totals.** `computeTotals` is used by the bag, the checkout summary and the mock
  API. The API recomputes prices from the catalogue and ignores any price sent by the client.
- **URL as filter state.** Shop filters are parsed from and serialised to the query string with
  validation; unknown values are ignored and defaults are omitted so URLs stay canonical.
- **Server vs client state.** TanStack Query owns everything that "comes from the API"; Zustand owns the bag,
  wishlist and checkout draft, persisted under versioned `veloura:*` keys.
- **Mock API realism.** Latency, 4xx/5xx errors (422 validation, 402 declined card, 409 stock conflict,
  500 outage), and stock checks, all switchable from the footer *Demo tools*.
- **Route-level code splitting** plus stable vendor chunks (`react`, `router`, `query`). Radix primitives are split
  by Rollup so route-only controls load with their route, and the footer *Demo tools* modal loads on first use.
- **Motion system.** One scale of durations and three easings (`src/index.css`); overlays, popovers and
  accordions animate with CSS only and fall back to short fades under `prefers-reduced-motion`.
- **Layout stability.** All product images are 4:5, served as 480/800/1200 px WebP with `srcset`, explicit
  aspect ratios and lazy loading below the fold; the hero image is preloaded.

## Testing

- **116 unit and component tests** in 15 files (Vitest): catalogue filtering, sorting, search ranking,
  pagination, URL query round-trip, seed-data consistency, cart variants and quantity limits, promo and
  shipping rules, cart and wishlist persistence, checkout schemas (Luhn, expiry), step guards, order
  creation through the mock API (including tampered prices, stock conflicts and declined cards), and
  components (quantity stepper, promo form, wishlist button, contact step, form controls).
- **Playwright end-to-end**: 79 tests on Chromium (Google Chrome channel), 58 on Firefox, 5 on mobile Chrome
  emulation, 142 executions in total. They cover browsing, filters and sorting, product selection and
  validation, quantity and stock limits, bag and promo, wishlist, search, the full checkout (cash and card,
  validation, decline), order confirmation and history, accounts, mobile, responsive layout, keyboard use of
  selects, menus, radio groups and dialogs, reduced motion, and axe-core
  WCAG 2.2 A/AA scans of every main page and dialog. Every test also fails if the browser logs a console
  error or an uncaught exception.
- Accessibility and responsive scans run on Chromium only; the functional suites run on both engines.

Automated accessibility tooling finds only part of the possible problems. Keyboard, focus and ARIA
behaviour is exercised in the functional specs, but the site has not been audited with real assistive
technology.

## Accessibility

Semantic landmarks, one `h1` per page, a skip link, labelled form fields with inline errors that are
announced, visible focus styles, focus trapping and return in dialogs, drawers and menus, Radix keyboard support (arrow keys, typeahead, Escape) in selects and menus, `aria-live` regions for
counts and search results, reduced-motion support, 44 px touch targets on primary controls, and text/background
colours chosen to meet WCAG AA contrast.

## SEO

Per-page `<title>` and meta description, canonical URL, Open Graph and Twitter tags, `favicon.svg`,
`robots.txt` (account, bag and checkout are excluded), `noindex` on session-specific pages, JSON-LD
`Product` data on product pages, and a generated `og-image.jpg`.

Open Graph image and canonical tags use site-relative paths because the project has no production domain.
Set absolute URLs for them when you deploy.

## Images and attribution

All photography is local (`public/images/`), downloaded once by `scripts/build-images.mjs` from
[Unsplash](https://unsplash.com) and processed with `sharp`. Photos are used under the
[Unsplash License](https://unsplash.com/license). Photographer credits for every image are recorded in
[`public/images/CREDITS.json`](public/images/CREDITS.json); the selection list lives in
`scripts/images.manifest.json`. Each product has three views: the original photo and two close-up crops
of it, so the gallery shows real framing differences without extra sources.

## Known limitations

- **Mock backend only.** Data is generated in the browser. Orders, accounts and subscribers live in
  `localStorage`, are per-browser, and are wiped by *Reset demo data* or clearing site data.
- **Simulated authentication.** Sign-in checks against the mock database and issues a fake token; passwords
  are compared in plain text inside the browser. That is acceptable only because nothing here is real. Do
  not reuse a real password.
- **No payment processing.** The card form is a demo that validates format only.
- **Stock is not decremented** when an order is placed, so the catalogue never runs out during a demo.
- **Colour swatches do not change the photo.** Each product has one photographed colourway; the product
  page says which. Selecting another colour changes the variant added to the bag.
- **One viewport-dependent navigation break.** The full desktop navigation appears from 1280 px; below that
  the menu drawer is used.
- **Service worker required.** The mock API needs a browser that supports service workers (all current
  desktop and mobile browsers, served over `localhost` or HTTPS).
- **No deployment.** This repository is not deployed and has no public URL. No git repository has been
  initialised.
- **Node version.** Built and verified on Node 22.12.0, which is why dependency versions were chosen to
  support it (Vite 7, ESLint 9, Vitest 4, React Router 7). `engines` pins the 22 line so local, CI and Vercel builds all use the same major version.
- Automated accessibility coverage is partial (see [Testing](#testing)); no manual screen-reader audit.

## Licence

Source code: for portfolio use. Photography: Unsplash License, credits in `public/images/CREDITS.json`.
The fictional brand, products, people, addresses and orders are invented for this demo.
