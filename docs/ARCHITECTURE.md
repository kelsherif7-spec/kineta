# Phase 3 — Website Plan & CMS Architecture

## Sitemap

```
/                                Home                     pages[slug=home]
/shop-all                        Full catalogue           route + filters
/collections/[slug]              Collection pages         collections
   women · men · unisex
   new-arrivals · best-sellers · sale
   running · training · yoga-and-studio
   everyday-essentials · recovery · outdoor
   matching-sets · considered-materials
/products/[slug]                 Product detail           products
/journal                         Journal index            posts
/journal/[slug]                  Journal post             posts
/journal/category/[slug]         Journal category         categories
/search?q=                       Site search              noindex
/about                           Brand story              pages
/our-materials                   Fabric technology        pages
/sustainability                  Responsibility           pages
/size-and-fit-guide              Sizing + fits            pages
/faq                             FAQs                     pages
/contact                         Contact + forms          pages
/shipping-and-delivery           Policy                   pages (policy)
/returns-and-exchanges           Policy                   pages (policy)
/privacy-policy                  Policy                   pages (policy)
/terms-and-conditions            Policy                   pages (policy)
/cookie-policy                   Policy                   pages (policy)
/accessibility-statement         Policy                   pages (policy)
/[404]                           Custom not-found         route
/sitemap.xml  /robots.txt        Generated
/admin                           Payload CMS
/api/*                           REST + GraphQL + forms
```

URL design decisions worth stating:

- **`/products/[slug]` is flat, not nested under a collection.** A product in five
  collections would otherwise have five URLs and a canonical problem. One product, one
  URL.
- **`/collections/` for shoppable listings, `/journal/` for editorial.** Two clean
  namespaces, no collisions.
- **Filters are query strings, not paths.** `?colour=Ink&size=m` keeps one canonical
  listing URL and lets the faceted variants be `noindex, follow`.

---

## User journeys

**1. Cold search → purchase intent**
`Google "squat proof leggings"` → `/products/ascent-seamless-legging` → reads fit note
and the squat-test claim → opens the size guide → selects colour → sizes shown for that
colour → adds to basket.
*Design response:* fit notes above the fold in the buy box, size guide anchored on the
same page rather than a modal that loses state, unavailable sizes disabled-and-visible
rather than hidden.

**2. Browse → filter → compare**
`/` → mega menu → `/collections/running` → filters to size L and In stock → sorts by
newest → compares two products.
*Design response:* filters are URL state, so the comparison is shareable and the back
button works. Facets are derived from products actually in scope, so no filter ever
returns zero.

**3. Research → trust → buy later**
`Google "how to stop leggings rolling down"` → `/journal/...` → shoppable strip at the
end → product.
*Design response:* every journal post carries `relatedProducts` and a CTA override.

**4. Returning shopper — support**
`/faq` or footer → `/returns-and-exchanges` → `/contact`.
*Design response:* legal links in the footer of every page; contact form routes by topic.

**5. Editor — homepage change**
`/admin` → Pages → Home → drag a section → Save → live preview → Publish.
*Design response:* no deploy, no developer, autosave drafts, live preview at four
breakpoints.

---

## CMS architecture

### Collections

| Slug | Purpose | Drafts | Versions | Notes |
|---|---|---|---|---|
| `products` | Catalogue | ✅ autosave + scheduled | 25 | Variants hold stock |
| `collections` | Shoppable listings | ✅ autosave | 20 | Manual + rule membership |
| `size-guides` | Reusable measurement tables | — | — | Referenced by products and blocks |
| `reviews` | Verified customer reviews | — | — | Public create, staff approve |
| `pages` | Every non-product page | ✅ autosave + scheduled | 30 | Auto-creates 301 on slug change |
| `posts` | Journal | ✅ autosave + scheduled | 20 | |
| `categories` | Journal taxonomy | — | — | |
| `media` | Files | — | — | 7 generated sizes, EXIF stripped |
| `faqs` | Reusable Q&A | ✅ | — | Feeds FAQ schema |
| `testimonials` | Marketing quotes | ✅ | — | **Never** feeds ratings |
| `forms` | Form definitions | — | — | |
| `form-submissions` | Stored submissions | — | — | Contains personal data |
| `tracking-scripts` | Third-party tags | — | — | Field-level role gating |
| `users` | Back-office accounts | — | — | Not customers |
| `redirects` | 301/302 map | — | — | Resolved in proxy/middleware |
| `activity-log` | Audit trail | — | — | Append-only |

### Globals

`site-settings` · `navigation` · `announcement-bar` · `seo-defaults` · `cookie-consent`

### Why `testimonials` and `reviews` are separate collections

This is the single most important modelling decision in the CMS. A testimonial is
marketing copy and may be illustrative; a review is feedback tied to a purchase. Only
`reviews` with `status: approved` can ever produce `AggregateRating` structured data
(`src/lib/schema.ts`). Merging them would make it trivially easy to publish fabricated
star ratings to Google — a policy violation and, in the UK and EU, a banned commercial
practice. The separation makes that mistake structurally impossible rather than merely
discouraged.

---

## Content models

### Product

```
Sidebar    slug · publishedAt (schedules launch) · inventoryStatus
           badge · salesRank

Details    title · shortDescription · description (rich text)
           gender · category · activities[] · collections[] · tags[]

Media      images[] { image, colour, shotType } · video · videoPoster

Pricing    price* · compareAtPrice · costPrice (role-gated)
           onSale · colours[] { name, hex, secondaryHex } · sizes[]
           variants[] { colour, size, sku, price, inventory,
                        lowStockThreshold, barcode, status, backorder }

Fabric     fabric { name, composition[] { material, %, isRecycled },
                    weight, opacity, features[] }
           fit { type, rise, notes, modelNote, sizeGuide→ }
           care { instructions[], note }
           sustainability { points[] { claim, substantiated }, recycled% }

Related    relatedProducts[] · crossSellProducts[] · accessories[]

SEO        (shared SEO group — see below)
```

\* Money is stored in **minor units as integers**. `19.99 * 3 = 59.97000000000001` in
floating point, and the error compounds once tax and discounts apply. Formatting
happens once, in `formatPrice()`.

**Inventory lives on the variant, never the product.** Size M in Slate can sell out
while Black is fully stocked, and the buy box has to reflect that per selection. The
product's `price` and `inventoryStatus` are *derived* from variants in a `beforeChange`
hook so the card, the filter, and the schema cannot disagree.

### Collection

`title · slug · shortDescription · description · image · heroImage ·
collectionType · membership (manual | rule | both) · rules { gender[], activities[],
tags[], onSaleOnly, newerThanDays } · featuredProducts[] (pinned) · defaultSort ·
layout[] (sections below the grid) · SEO`

Rule membership is what keeps New Arrivals and Sale correct without anyone maintaining
them. `both` is a union — assigned **or** matching — because either is a legitimate way
to belong.

### Page

`title · slug · pageType (standard | home | campaign | policy) · showBreadcrumbs ·
layout[] (38 block types) · pageScripts[] · SEO`
Policy pages additionally: `placeholderLegal · lastReviewed · effectiveDate`.

### Post

`title · slug · excerpt · featuredImage · content[] (12 block types) · category ·
author · tags[] · featured · readingMinutes · relatedProducts[] · relatedPosts[] ·
ctaOverride · SEO`

### Shared SEO group

Attached to products, collections, pages, posts, and categories:

```
Search listing   title (≤70) · description (≤180) · focusKeyword · secondaryKeywords[]
Indexing         noIndex · noFollow · canonicalUrl (validated) · robotsDirectives[]
Social           ogTitle · ogDescription · ogImage · ogType
                 twitterTitle · twitterDescription · twitterImage · twitterCard
Structured data  disableAutoSchema · customSchema (JSON, validated)
```

Every field is optional. Resolution order is: editor value → derived from the document
→ site default. A page ships valid metadata even if nobody opens the SEO tab — the most
common real case.

---

## Page-builder blocks (38)

| Group | Blocks |
|---|---|
| **Openers** | Hero banner · Split hero · Video hero · Promotional banner |
| **Selling** | Featured products · Product carousel · Collection grid · Shop-by-activity tiles · Shop the look · Lookbook |
| **Telling** | Text · Image and text · Multi-column · Brand story · Value proposition · Performance technology · Responsible materials · Statistics |
| **Proof** | Testimonials · Product reviews · Lifestyle gallery · Community gallery (UGC) · People (ambassadors/coaches/athletes) · Press logos · Social feed |
| **Converting** | Newsletter signup · Promotional offer · Countdown timer · Call to action · Journal preview · Form |
| **Guidance** | Size guide · Fit guide · Comparison table · FAQ accordion · Store locator |
| **Structure** | Spacer · Divider · Custom HTML |

Every block carries a **Section settings** panel:

- **Appearance** — background (none/chalk/ink/moss/signal/image) · width
  (narrow/contained/wide/full) · text alignment · space above · space below ·
  anchor ID · extra CSS classes
- **Visibility & scheduling** — hide · device targeting · show from · hide after

Scheduling is evaluated at **request time on the server** (`isBlockVisible()`), so a
sale banner appears and disappears at exactly the configured moment with no cron job.
The cost is that pages carrying scheduled sections must not be cached indefinitely —
hence `revalidate = 3600`.

Device targeting uses **CSS, not conditional rendering**, so the HTML is identical for
every visitor and stays cacheable at the CDN.

> **Block slugs are short (`hero`, `products`, `impact`) on purpose.** Payload composes
> table and enum names from the collection slug plus the full field path, and both
> SQLite and Postgres cap identifiers at 63 characters. `collections` +
> `_blocks_sustainability_section_` + `_appearance_padding_bottom` exceeds it. Slugs are
> database identifiers — renaming one orphans existing content.

---

## User roles

| Role | Products | Pages/Posts | Media | Nav | SEO | Tracking | Users | Delete |
|---|---|---|---|---|---|---|---|---|
| **Super Administrator** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ **incl. raw code** | ✅ | ✅ |
| **Store Administrator** | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | ✅ |
| **Content Administrator** | — | ✅ | ✅ | ✅ | ✅ | — | — | ✅ content |
| **Merchandiser** | ✅ | — | ✅ | — | — | — | — | — |
| **Marketing Manager** | — | ✅ | ✅ | ✅ | ✅ | ✅ **IDs only** | — | — |
| **Editor** | — | ✅ create/edit | ✅ | — | — | — | — | — |
| **Reviewer** | — | approve | — | — | — | — | — | — |

Roles are **additive** — a person can hold several. `superAdmin` bypasses every check.

**The critical distinction:** a Marketing Manager can create a tracking script and
paste a validated ID, but the `customCode` field is gated at the *field* level to Super
Administrators. That gate survives any future loosening of the collection's `update`
access — which is exactly why it is on the field and not the collection.

The same technique protects `users.roles` (otherwise any user could self-promote by
editing their own profile, which `selfOrSuperAdmin` permits) and `products.costPrice`.

---

## Request flow

```
Request
  │
  ├─ proxy/middleware ──── redirects lookup (cached 1h) ─── 301/302
  │
  ├─ (payload)/admin ───── Payload admin panel
  │
  └─ (frontend)/…
       ├─ layout          site-settings → CSS custom properties on <html>
       │                  navigation, announcement bar, footer
       │                  ConsentProvider → TrackingScripts (consent-gated)
       │                  Organization + WebSite JSON-LD
       │
       └─ page            Local API (in-process, access control applied)
                          → RenderBlocks → block components
                          → page-specific JSON-LD
```

Theming is server-rendered as inline custom properties, so a palette change from Site
Settings applies with no rebuild and no flash of the wrong colours.

---

## Where things live

```
src/
  access/            role definitions + access functions (collection AND field level)
  blocks/            38 block field definitions
  collections/       Payload collection configs
  globals/           site settings, navigation, marketing globals
  fields/            reusable field groups — seo, slug, link, layout, appearance
  hooks/             activity log
  lib/               analytics · blocks · colour · format · links · payload
                     productQuery · schema · seo · sort · theme
  components/
    admin/           custom admin UI (contrast report, row labels, notices)
    blocks/          one renderer per block, plus BlockShell and RenderBlocks
    consent/         ConsentProvider + CookieBanner
    forms/           DynamicForm + NewsletterForm
    layout/          header, footer, announcement bar
    product/         card, gallery, buy box, filters, reviews, size guide
    search/          search box
    tracking/        script loader + vendor snippet templates
    ui/              CmsLink · Media · RichText · Icon · FaqAccordion · …
  seed/              seed data + placeholder image generation
  app/
    (frontend)/      storefront routes
    (payload)/       admin + API mount
    api/             form submission, redirect lookup
```
