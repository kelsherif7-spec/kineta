# KINETA

A production-ready activewear storefront with a full content management system.

**KINETA is a fictional brand.** Every product, price, quote, claim, and address on this
site is illustrative placeholder content, labelled as such in the CMS and on the page.
Read [`docs/PRE-LAUNCH-CHECKLIST.md`](docs/PRE-LAUNCH-CHECKLIST.md) before using any of
it commercially.

---

## Quick start

```bash
cp .env.example .env
```

Set at minimum:

```bash
# generate: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
PAYLOAD_SECRET=<32+ random bytes>
DATABASE_URI=file:./kineta.db
NEXT_PUBLIC_SERVER_URL=http://localhost:3000
SEED_ADMIN_EMAIL=you@example.com
SEED_ADMIN_PASSWORD=<something strong>
```

```bash
npm install
npm run seed                          # ~80s — 15 products, 13 pages, 10 posts
npx tsx src/seed/apply-photos.ts      # ~3min — downloads 109 stock photographs
npm run dev
```

| | |
|---|---|
| Storefront | http://localhost:3000 |
| CMS | http://localhost:3000/admin |

---

## Stack

**Next.js 16** · **Payload CMS 3** · **React 19** · **Tailwind CSS 4** ·
**TypeScript (strict)** · SQLite → Postgres · sharp

Payload runs *inside* the Next app — one codebase, one deployment, one process. The CMS
is a TypeScript config, not a separate service.

Why this stack over Shopify or WordPress:
[`docs/PLATFORM-COMPARISON.md`](docs/PLATFORM-COMPARISON.md).

---

## What's here

Photography is real stock imagery from Pexels (free for commercial use). **It does not
include model releases** — see [PRE-LAUNCH-CHECKLIST.md](docs/PRE-LAUNCH-CHECKLIST.md)
§ 5 before using it commercially.

**Storefront** — home, shop-all, 14 collection pages with server-side filtering and
sorting, 15 product pages with variant selection, journal with categories, site search
across products/collections/posts/FAQs, six policy pages, custom 404.

**CMS** — 38-block page builder with per-section backgrounds, spacing, device
targeting, and scheduling. Seven roles with field-level access control. Media library
with seven generated sizes and focal points. Per-document SEO with live character
guidance. A secure tracking-script manager. Consent-gated analytics. Editor-managed
redirects with automatic 301s on slug change. Append-only audit log.

**Not included** — cart, checkout, payments, orders, customer accounts. The
architecture and placeholder components are in place;
[`docs/ECOMMERCE-ROADMAP.md`](docs/ECOMMERCE-ROADMAP.md) covers the three routes to a
working checkout, with Stripe Checkout as the recommended two-week first step.

---

## Three things worth knowing before you read the code

**1. Money is stored in minor units as integers.** `19.99 * 3` is
`59.97000000000001` in floating point, and the error compounds once tax and discounts
apply. Formatting happens once, in `formatPrice()`.

**2. Inventory lives on the variant, never the product.** Size M in Slate can sell out
while Black is fully stocked. The product's headline price and stock status are
*derived* from variants in a `beforeChange` hook, so the card, the filter, and the
structured data cannot disagree.

**3. `testimonials` and `reviews` are separate collections, deliberately.** Only
approved rows in `reviews` can ever produce `AggregateRating` structured data. If there
are none, the property is omitted entirely rather than defaulted. Fabricating review
data is a Google policy violation and, in the UK and EU, a banned commercial practice —
the separation makes that mistake structurally impossible rather than merely
discouraged.

---

## Commands

```bash
npm run dev                 # development
npm run build               # production build
npm run start               # serve the production build
npm run typecheck           # tsc --noEmit
npm run seed                # idempotent — skips what already exists
npm run seed -- --fresh     # wipe and reseed
npm run generate:types      # after any schema change
npm run generate:importmap  # after adding a custom admin component
npm run backup              # snapshot database + media
npm run photos              # download and apply stock photography
npm run prune:media         # report orphaned media files (--delete to remove)
npm run migrate:create      # generate a migration (required for Postgres)
npm run build:netlify       # migrate + build, used by Netlify
```

---

## Documentation

| | |
|---|---|
| [BRAND.md](docs/BRAND.md) | Name selection, positioning, voice, photography direction |
| [PLATFORM-COMPARISON.md](docs/PLATFORM-COMPARISON.md) | Shopify vs WooCommerce vs this, with costs |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Sitemap, content models, roles, request flow |
| [DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md) | Colour, type, components, wireframes |
| [CONTENT.md](docs/CONTENT.md) | The catalogue, collections, copy, journal plan |
| [SEO-STRATEGY.md](docs/SEO-STRATEGY.md) | Keywords, metadata, schema, analytics, tracking |
| [CMS-GUIDE.md](docs/CMS-GUIDE.md) | **For non-technical administrators** |
| [ACCESSIBILITY.md](docs/ACCESSIBILITY.md) | WCAG 2.2 AA — decisions and known gaps |
| [PERFORMANCE.md](docs/PERFORMANCE.md) | Core Web Vitals approach |
| [SECURITY.md](docs/SECURITY.md) | Threat model, controls, what is *not* covered |
| [TESTING.md](docs/TESTING.md) | What was verified, and the full manual plan |
| [DEPLOY-NETLIFY.md](docs/DEPLOY-NETLIFY.md) | **Netlify, step by step** |
| [DEPLOYMENT.md](docs/DEPLOYMENT.md) | General hosting, Postgres, S3, migrations |
| [MAINTENANCE.md](docs/MAINTENANCE.md) | Backups, upgrades, routine tasks |
| [ECOMMERCE-ROADMAP.md](docs/ECOMMERCE-ROADMAP.md) | Adding checkout |
| [PRE-LAUNCH-CHECKLIST.md](docs/PRE-LAUNCH-CHECKLIST.md) | **Read before trading** |

---

## Project layout

```
src/
  access/       roles + access functions (collection AND field level)
  blocks/       38 page-builder block definitions
  collections/  Payload collections
  globals/      site settings, navigation, marketing
  fields/       reusable field groups — seo, slug, link, layout, appearance
  lib/          format · links · schema · seo · theme · analytics · productQuery
  components/
    admin/      custom CMS UI — contrast report, row labels, notices
    blocks/     one renderer per block
    consent/    consent provider + cookie banner
    product/    card, gallery, buy box, filters, reviews
    tracking/   script loader + reviewed vendor snippet templates
    ui/         CmsLink · Media · RichText · Icon · …
  seed/         seed data + generated placeholder imagery
  app/
    (frontend)/ storefront
    (payload)/  admin + API
    api/        form submission, redirect lookup
```

---

## Verified on this build

TypeScript strict with no errors · production build with 69 prerendered pages · seed
from empty · all routes 200 · real 404 · exactly one `<h1>` per page · no brand
doubling in titles · correct canonicals · faceted URLs `noindex, follow` · 61-URL
sitemap · Product/Breadcrumb/FAQ/Organization/WebSite JSON-LD · **no `AggregateRating`
without approved reviews** · variant selection gating the CTA · out-of-stock sizes
disabled and labelled · cookie banner with equal-prominence controls.

Not yet done: browser matrix, screen readers, Lighthouse on production hardware,
penetration test. See [TESTING.md](docs/TESTING.md).

---

## Licence

MIT for the code. The KINETA name, copy, and brand concept are original work created
for this project — the placeholder content is not licensed for commercial use as-is and
must be replaced. See [PRE-LAUNCH-CHECKLIST.md](docs/PRE-LAUNCH-CHECKLIST.md).
