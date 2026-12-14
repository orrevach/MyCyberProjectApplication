# FORMA — Precision 3D-Printed Objects

A premium, bilingual (English / Hebrew) e-commerce storefront for **FORMA**, a 3D-printing design studio.
Fully runnable locally: no backend, no paid services, and no real payments.

## Quick start

```bash
cd forma-web
npm install
npm run dev        # http://localhost:5173
```

| Script              | What it does                                                    |
| ------------------- | --------------------------------------------------------------- |
| `npm run dev`       | Starts the dev server                                           |
| `npm run build`     | Type-checks and builds a production bundle into `dist/`        |
| `npm run preview`   | Serves the production build                                     |
| `npm test`          | Unit tests (cart logic, catalog integrity, search, i18n parity) |
| `npm run test:e2e`  | Browser smoke test against a running dev server (needs Playwright) |

Requires Node 18+.

## Features

- **Bilingual with full RTL.** The language switcher sits in the header, the mobile menu and the footer. Switching flips `dir`/`lang` on `<html>`. Layouts use CSS logical properties, so they mirror without per-component overrides. Directional icons flip too. The choice is saved in the browser.
- **Homepage.** It has a "live printing" hero (the object is revealed layer by layer, with a layer counter), a trust bar, a featured bento grid, 8 categories, best sellers, a custom-printing section, new arrivals and a brand intro.
- **Catalog.** There are 32 demo products across 8 categories. You can search (English and Hebrew), filter by category and sort 5 ways. Filters live in the URL, so results can be shared and the back button works. Each product shows its stock status: in stock, low stock, sold out or made to order.
- **Product pages.** Each has a 4-view gallery, color variants (sold-out colors are marked and can't be bought), a quantity selector, highlights, specifications and related products.
- **Cart.** There is a slide-out drawer and a full cart page. You can change quantities and remove items. It shows a free-shipping progress bar and accepts a demo promo code (`FORMA10`). The cart is saved in `localStorage`.
- **Demo checkout.** Three steps (information, shipping, payment) with validation. Payment is simulated: no card details are collected. Placing an order leads to an order confirmation page, which still works after a reload.
- **Custom 3D printing page.** A request form covering description, category, multiple colors, material, dimensions, quantity, a reference file (kept local) and special instructions. It shows a live preview and an FAQ.
- **Legal pages.** Privacy, Terms, Shipping, Returns and Cookies, in both languages. Every page carries a clear **demo text, requires legal review** notice.
- **Product imagery.** Every product image is a procedural isometric SVG render with visible print-layer lines (`src/components/art`). The images re-color instantly for each filament variant, stay sharp at any size and need no image hosting. Once real photography exists, replace `<ProductArt>` with `<img>`.

## Architecture

```
src/
  commerce/            ← the ONLY data boundary the UI talks to
    types.ts           Shopify-shaped domain model (Product/Variant/Collection/CartLine/Order)
    provider.ts        CommerceProvider interface
    query.ts           pure search/filter/sort
    local/             demo backend: catalog, products, localStorage orders
    shopify/           Storefront API adapter stub (not connected) + integration plan
    index.ts           selects the provider via VITE_COMMERCE_PROVIDER
  store/               cart: pure reducer (cartLogic.ts) + React context (cart.tsx)
  i18n/                en/he dictionaries (type-checked to match), provider, legal copy
  components/          layout (header, mega-menu, search, drawers, footer), ui, product, cart, art
  pages/               route components
  styles/global.css    design tokens + primitives
```

### Shopify readiness

Shopify isn't connected, but you can add it later without rebuilding the UI:

1. Pages and components never import demo data directly. They call `commerce.*` (see `commerce/provider.ts`).
2. The types mirror the Storefront API: products have `handle`s and per-color `variants`, collections have handles, and cart lines are keyed by variant ID.
3. To connect Shopify, implement `commerce/shopify/shopifyProvider.ts` (the file contains a step-by-step plan). Then set `VITE_COMMERCE_PROVIDER=shopify` plus the store domain and token in `.env.local` (see `.env.example`).
4. The cart actions `add`, `update` and `remove` map directly onto `cartLinesAdd`, `cartLinesUpdate` and `cartLinesRemove`. Checkout becomes a redirect to `cart.checkoutUrl`.

## Demo notes

- All prices, products, reviews and policies are illustrative.
- No data leaves the browser. Orders and custom requests are stored in `localStorage`.
- The legal text is placeholder text and must be reviewed by a qualified lawyer before use.
