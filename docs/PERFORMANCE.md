# Performance

Targets: Lighthouse **Performance ≥ 90 · Accessibility ≥ 90 · Best Practices ≥ 90 ·
SEO ≥ 95**.

---

## What the architecture gives you for free

**Server components by default.** Product data, collection queries, block content, and
metadata never reach the client bundle. The client components are only: the header
(menu state), the buy box, the gallery, filters, forms, the consent provider, the
countdown, and the announcement rotator.

**In-process data access.** The storefront uses Payload's Local API, not HTTP. No
serialisation, no network hop, and access control still applies. Each getter is wrapped
in React's `cache()`, so a value fetched by the layout, the page, and a block during one
render costs a single query.

**Static generation with ISR.**

| Route | `revalidate` | Why |
|---|---|---|
| Home | 3600s | Scheduled sections need a ceiling |
| Pages | 3600s | |
| Products | 900s | Stock changes |
| Collections | 900s | Stock and membership rules |
| Journal | 3600s | |
| Search | dynamic | Query-dependent |

69 pages prerender at build time.

---

## Images — the whole game on a storefront

Seven sizes are generated once on upload by sharp and served as WebP; Next negotiates
AVIF per request via `images.formats`. The named breakpoints match the layouts the
design system actually uses, so `sizes` can name a real candidate.

```
thumbnail  400×500    gallery rail
card       640×800    product cards
portrait  1000×1250   product detail, tiles
square    1000×1000   flat lays, UGC
wide      1600×900    editorial
hero      2400×1350   full-bleed
og        1200×630    social sharing
```

**`sizes` is set on every single image.** Without it the browser assumes full-viewport
width and downloads the largest candidate — on a 4-across grid that is roughly a 4×
bandwidth waste on mobile, and it is the most common cause of a poor LCP on an
image-heavy site.

```ts
productCard: '(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw'
thirdColumn: '(min-width: 768px) 33vw, 100vw'
```

**Priority is explicit and rationed.** The hero block exposes a "load with high
priority" toggle with a warning that turning it on lower down the page slows things.
Only the first four product cards in a grid get it. Everything else lazy-loads.

**Two hero images, not one.** A mobile hero field means phones never download the
2400px landscape crop. Where there is no mobile crop, the editor's focal point drives
`object-position` so the subject stays in frame.

**The hover swap is lazy.** On a 24-item grid, eagerly loading two images each would
double page weight for an interaction most visitors never make.

**EXIF is stripped** on upload — smaller files, and it removes GPS coordinates from
phone photos.

---

## Fonts

Self-hosted by `next/font`. Removes the render-blocking request to Google's CDN,
emits a preload link, and applies `font-display: swap` — no layout shift, no
third-party connection.

Two families, six weights total. Variable fonts, subset to Latin.

---

## Third-party scripts — the usual culprit

Third-party tags are the most common cause of a poor performance score, so the CMS
makes the cost visible and the default safe:

- Every script is **disabled by default**
- Load strategy is a field, defaulting to `afterInteractive`, with `lazyOnload` offered
  for non-urgent tools and `beforeInteractive` labelled *"slows the page, use sparingly"*
- Placement guidance says to follow the vendor's instructions and warns that `<head>`
  delays the page
- **Nothing non-essential loads at all until consent is given** — which means an
  unconsented visitor gets a page with zero third-party requests
- Campaign scripts can carry an end date, so tags clean themselves up

---

## CSS and JavaScript

Tailwind 4 with a PostCSS pipeline; only used utilities ship. The design system is CSS
custom properties, so a palette change is a value swap, not a new stylesheet.

Theme variables are inlined on `<html>` at request time — no extra request, and no
flash of the wrong palette, because it is server-rendered.

`optimizePackageImports` trims the barrel imports from `@payloadcms/ui`.

**No client-side filtering library.** Filters are URL state resolved on the server, so
the listing page ships no filtering JavaScript at all. Carousels are native scroll-snap
containers rather than a JS carousel — keyboard scrollable, works without JavaScript,
respects platform momentum scrolling, zero bundle cost.

**No icon library.** Sixteen inline SVGs instead of ~40kB of JavaScript.

---

## Layout stability (CLS)

- Every image has explicit dimensions or a fixed aspect-ratio container
- Fonts are preloaded with `swap`
- The announcement bar is server-rendered, not injected
- The countdown reserves its height before the first tick
- The sticky buy bar is `translate`-animated outside the flow
- `min-h-[80svh]` on heroes, not `vh` — on mobile Safari `100vh` includes the area
  behind the collapsing address bar, so a `vh` hero is clipped on load and shifts as you
  scroll

---

## Database

Every listing query is bounded (`limit`), relationship depth is set per query (`depth:
0` where only IDs are needed), and unique/indexed fields cover slug lookups. Facets are
built from one query over the in-scope set rather than N queries per filter.

**Known ceiling:** search uses SQL `LIKE`. Fine to a few thousand documents; beyond
that, add Typesense or Meilisearch.

---

## Before going live

- [ ] **Move media to S3 or Cloudflare R2.** Local disk does not survive a redeploy on
      Vercel, Fly, or Railway. This is the first thing to do.
- [ ] Move SQLite → Postgres
- [ ] Cloudflare (or equivalent) in front of the origin
- [ ] `push: false` and real migrations
- [ ] Replace placeholder imagery with compressed real photography — target under 200KB
      for a hero at 2400px
- [ ] Run Lighthouse against the **production** build; `next dev` scores are meaningless
- [ ] Add on-demand revalidation so editor saves publish instantly rather than waiting
      out the ISR window
- [ ] Set up Real User Monitoring — lab scores and field data diverge

## Measuring honestly

```bash
npm run build && npm run start
npx lighthouse http://localhost:3000 --view --preset=desktop
npx lighthouse http://localhost:3000 --view    # mobile, throttled — the one that counts
```

Test the **mobile** profile with throttling on. It is the number that reflects a real
visitor on a real phone, and the one Google uses.
