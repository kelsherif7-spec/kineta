# Phase 6 — SEO & Analytics

## Keyword strategy

### The shape of the plan

A new brand cannot rank for "activewear" (huge, dominated, brand-driven). It can rank
for **specific problems** and **long-tail product qualifiers**. So the plan puts
commercial keywords on collection pages, product qualifiers on product pages, and
spends its editorial effort on problem-solving queries where a small site can genuinely
win — then links those to the products that answer them.

### Cluster 1 — Category (collection pages, commercial intent)

| Keyword | Target page | Difficulty |
|---|---|---|
| womens activewear | `/collections/women` | Very high — long game |
| mens activewear | `/collections/men` | Very high |
| unisex activewear | `/collections/unisex` | Medium |
| running clothing | `/collections/running` | High |
| training apparel / gym clothes | `/collections/training` | High |
| yoga clothing | `/collections/yoga-and-studio` | High |
| athleisure | `/collections/everyday-essentials` | Very high |
| recovery wear | `/collections/recovery` | **Low — priority** |
| sustainable activewear | `/collections/considered-materials` | Medium |

### Cluster 2 — Product qualifiers (product pages, high intent)

These convert best and are the most winnable. Each is the focus keyword of a real
product page in the seed.

`seamless leggings` · `squat proof leggings` · `high waisted leggings` ·
`medium support sports bra` · `high support sports bra` · `womens running shorts` ·
`split hem running shorts` · `mens training shorts` · `7 inch shorts` ·
`shorts with zip pocket` · `mens compression tights` · `heavyweight hoodie` ·
`oversized hoodie` · `organic cotton joggers` · `packable insulated jacket` ·
`crop tank with built in bra` · `gym bag with wet compartment` · `running socks`

### Cluster 3 — Problem-solving (journal, informational — where a new site wins)

| Keyword | Post | Why it works |
|---|---|---|
| leggings rolling down | *How to stop your leggings rolling down* | High intent, low competition, converts straight to a legging PDP |
| first 5k training plan | *Your first 5k* | High volume, builds running authority |
| squat proof leggings *(what it means)* | *What "squat-proof" actually means* | Commercial investigation — captures comparison shoppers |
| is recycled polyester sustainable | *Recycled polyester: what it solves* | Trust-building, supports the materials position |
| post workout recovery | *The twenty minutes after training* | Supports the Recovery collection |
| inclusive sizing activewear | *Why we grade every size* | Brand differentiator, reduces returns |
| winter running kit | *Running through a British winter* | Strong seasonal Q4 traffic |
| how to wash activewear | *How to make activewear last* | Evergreen, supports durability claim |
| strength training for runners | *Minimum effective dose* | Bridges Running and Training |
| sports bra support levels | *Explained properly* | Directly supports two bra PDPs |

### Cluster 4 — Support (FAQ and policy)

`activewear size guide` · `how to measure for leggings` · `activewear returns` —
low volume, high value: these answer the questions that block a purchase.

### Search intent map

| Intent | Page type | Job |
|---|---|---|
| Informational | Journal, FAQ, size guide | Answer completely, then link to the product that solves it |
| Commercial investigation | Collections, comparison and fit guides | Help them choose; name trade-offs honestly |
| Transactional | Product pages | Remove doubt — fit note, stock, delivery, returns |
| Navigational | Home, About | Confirm they are in the right place |

### Internal linking rules

1. Every journal post links to **at least two products** (`relatedProducts` renders a
   shoppable strip) and **one collection**.
2. Every collection intro links to **two or three specific products by name** in the
   body copy — this is why collection descriptions are rich text, not a plain field.
3. Every product links to related, cross-sell, and its size guide.
4. Breadcrumbs on every page create a crawlable hierarchy.
5. The footer links every collection from every page.
6. **Anchor text is descriptive** — "Ascent Seamless Legging", never "click here".

### Content priorities

**Months 1–3:** the ten seeded posts + all collection descriptions. Get the fit guides
and size guides genuinely excellent — they are linked from every product page and
directly reduce returns.
**Months 4–6:** one post per week against Cluster 3. Build out sports-bra and legging
comparison content.
**Months 7–12:** seasonal (winter running, new-year training), plus a materials
transparency page once supplier data is verified.

**Never** write to a keyword density target. Every seeded page is written for the
reader first; the keyword is a check on topic, not an instruction to repeat a phrase.

---

## Metadata

### Resolution order

1. What the editor typed in the SEO tab
2. A value derived from the document — title, excerpt, first image
3. Site-wide defaults from the `seo-defaults` global

A page therefore ships valid, non-duplicate metadata even when nobody opens the SEO
tab. That is the common case and the system is built for it.

### Character guidance shown in the CMS

| Field | Target | Hard limit |
|---|---|---|
| SEO title | 50–60 | 70 |
| Meta description | 140–160 | 180 |
| Open Graph title | ~60 | — |
| Open Graph description | ~110 | 200 |

### Worked examples

**Product**
```
Title        Ascent Seamless Legging — squat-proof high-waisted leggings   (59)
Description  High-waisted seamless leggings with four-way stretch, a no-roll
             waistband, and full opacity. Squat-tested in every size from
             XXS to 4XL.                                                   (156)
Canonical    https://kineta.example/products/ascent-seamless-legging
Robots       index, follow
og:image     …/ascent-seamless-legging-1-1200x630.jpg
```

**Collection**
```
Title        Running Clothing — shorts, tights, and layers for runners     (56)
Description  Running kit designed against chafing, bounce, and water
             retention: bonded liners, secure pockets, reflective detail,
             and fast-drying knits.                                        (152)
```

**Filtered collection** — `/collections/running?colour=Ink`
```
Robots       noindex, follow      ← near-duplicate; keeps crawl budget on the
Canonical    /collections/running    canonical listing while link equity still flows
```

**Paginated** — `/collections/running?page=2`
```
Canonical    /collections/running?page=2   ← self-canonical. Pointing page 2 at
rel          prev / next                      page 1 hides its products entirely.
```

---

## Structured data

| Schema | Where | Notes |
|---|---|---|
| `Organization` | Every page (root layout) | `address` omitted while `addressIsPlaceholder` |
| `WebSite` + `SearchAction` | Every page | Enables sitelinks search box |
| `BreadcrumbList` | Products, collections, pages, posts | |
| `Product` + `AggregateOffer` | Product pages | Real price range, real availability |
| `AggregateRating` + `Review` | Product pages | **Only when approved reviews exist** |
| `BlogPosting` | Journal posts | |
| `CollectionPage` + `ItemList` | Collections, shop-all | |
| `FAQPage` | FAQ accordion blocks | Only where answers are visibly on the page |
| `ContactPage` | Contact | |

### The rule that matters most

`AggregateRating` and `Review` are generated **only** from rows in the `reviews`
collection with `status: approved`. Testimonials never contribute. If there are no
approved reviews the property is **omitted entirely**, not defaulted to a placeholder.

This is enforced structurally: `productSchema()` takes an `approvedReviews` array that
comes from a query filtered on approved status, and spreads the rating properties only
when `length > 0`. There is no code path that can emit a rating without a review behind
it.

Fabricating review data is a Google policy violation that earns a manual action, and in
the UK and EU it is a banned commercial practice under consumer protection law. The
same reasoning omits `Organization.address` while the address is a placeholder.

Verify with the [Rich Results Test](https://search.google.com/test/rich-results).

---

## Technical SEO — what is implemented

- Semantic HTML5 throughout; one `<h1>` per page (verified — see `docs/TESTING.md`)
- Clean, lowercase, hyphenated URLs; no IDs or query strings in canonical paths
- `sitemap.xml` — published, indexable URLs only; excludes anything marked `noIndex`;
  returns empty when `searchEngineVisibility` is off
- `robots.txt` — blocks `/admin`, `/api/`, `/search`, and every faceted parameter
- Canonical tags on every page, with self-canonicals on pagination
- `rel="prev"` / `rel="next"` on paginated listings, as real `<a>` elements crawlers
  can follow
- Breadcrumbs, visual and structured
- **Editor-managed redirects**, resolved in proxy/middleware
- **Automatic 301 when a published page's slug changes** — this is the one nobody
  remembers to do by hand
- Required alt text on every media upload, with guidance on writing it
- `next/image` with correct `sizes` on every image
- Custom 404 that offers routes and best sellers rather than dead-ending
- Open Graph and Twitter card metadata with a generated 1200×630 crop
- One product = one URL, regardless of how many collections it belongs to
- **A single site-wide kill switch** (`searchEngineVisibility`) that adds a site-wide
  `noindex`, empties the sitemap, and disallows everything in robots.txt — belt and
  braces, because either alone has a known failure mode

---

## Analytics

### Event naming

`snake_case`, `object_action`, matching GA4's reserved names wherever one exists
(`view_item`, `add_to_cart`, `purchase`) so GA4's built-in e-commerce reports work with
no configuration. Bespoke names only where GA4 has no equivalent.

### Data layer, not vendor calls

Everything is pushed to `window.dataLayer`. Whether that reaches GA4, Meta, or nothing
is decided by the tag manager and by consent — the application never knows which
vendors are installed. Adding TikTok later is a change in the CMS, not in the code.

**`push()` is a no-op until the visitor has accepted the `analytics` category.** Events
raised before consent are **dropped, not queued** — replaying someone's pre-consent
browsing the moment they click accept is exactly what consent exists to prevent.

### Implemented now

| Event | Fires when |
|---|---|
| `view_item` | Product page loads |
| `select_item` | Product card clicked |
| `add_to_cart` | Add to basket (records the event; checkout is not implemented) |
| `add_to_wishlist` | Wishlist tapped |
| `search` | Search submitted |
| `filter_apply` / `filter_clear` | Filter toggled / cleared |
| `sort_change` | Sort changed |
| `size_select` / `colour_select` | Variant selection |
| `size_guide_open` | Size guide opened |
| `form_submit` / `newsletter_signup` | Form succeeded |
| `discount_applied` | Discount code copied |
| `consent_update` | Consent given or changed |

### Ready, pending checkout

`view_cart` · `remove_from_cart` · `begin_checkout` · `add_shipping_info` ·
`add_payment_info` · `purchase` · `refund`

### Data layer shape

```js
// Standard GA4 ecommerce
dataLayer.push({ ecommerce: null })            // clears the previous object
dataLayer.push({
  event: 'add_to_cart',
  ecommerce: {
    currency: 'GBP',
    value: 68.00,
    items: [{
      item_id: 'KIN-ASC-LEG-INK-M',            // the SKU, not the product ID
      item_name: 'Ascent Seamless Legging',
      item_brand: 'KINETA',
      item_category: 'leggings',
      item_category2: 'women',
      item_variant: 'Ink / m',
      price: 68.00,                            // major units for GA4
      quantity: 1,
    }],
  },
})
```

### Google Consent Mode v2

`ConsentProvider` pushes a `consent_update` on every change, mapping our four
categories onto `analytics_storage`, `ad_storage`, `ad_user_data`,
`ad_personalization`, `functionality_storage`, `personalization_storage`, and
`security_storage`. Sent whether or not GA is installed — harmless if not, essential if
it is, because gtag buffers these.

---

## Tracking-script management

### Threat model

A script added here runs with full privileges in every visitor's browser. It can read
the DOM, exfiltrate form input, and — once checkout exists — skim card details. It is
the highest-value target in the CMS. Three controls apply:

1. **Role gate.** Raw `customCode` is writable by Super Administrators only, enforced
   at the **field** level so it survives any future loosening of the collection's
   `update` access.
2. **Preset IDs over raw code.** For fifteen common vendors an editor pastes an ID
   (`G-XXXXXXX`, `GTM-XXXXX`) and the snippet is generated server-side from a reviewed
   template in `src/components/tracking/snippets.ts`. A compromised marketing account
   can change *which* GA property receives data; it cannot introduce new code.
3. **Consent gating.** Every script declares a category. Non-essential categories are
   **never rendered** — not merely hidden — until consent is given, so a denied vendor
   makes no network request at all.

Every interpolated ID passes through `esc()`, which neutralises `</` because the HTML
parser terminates a script block on `</script` regardless of JavaScript string
context — the classic injection escape that string escaping alone does not stop.

### Supported presets

Google Analytics 4 · Google Tag Manager · Google Search Console verification ·
Google Ads conversion · Meta Pixel · Microsoft UET · Pinterest · TikTok · Snapchat ·
LinkedIn Insight · Klaviyo · Mailchimp · Hotjar · Microsoft Clarity · domain
verification · **Custom** (Super Admin only)

### Per-script controls

Name · description · enabled (**off by default**) · placement (`head` /
`bodyStart` / `bodyEnd`) · load strategy · scope (global / page types / specific pages)
· device targeting · consent category · start and end dates · last modified by

### Validation

- Pasting a whole `<script>` snippet into an ID field is caught and explained
- Each preset validates its ID against a format pattern with a worked example
- Custom code is checked for balanced `<script>` tags and rejected if it contains
  `<html>`, `<head>`, or `<body>`
- Webhook URLs must be `https://`

The structural checks are **not** a security boundary — the role gate is. They exist so
a truncated paste cannot break every page on the site.

### Adding a script — the editor's path

1. Marketing → Tracking & scripts → **New**
2. Name it something a colleague will understand in six months
3. Pick the tool; the ID field relabels itself and tells you where to find the value
4. Paste the ID only
5. Choose placement (follow the vendor's instructions) and consent category
6. Set an end date if it is for a campaign — this is how tags get cleaned up
7. Save, then tick **Active**
8. Verify in the browser's network tab **after accepting cookies**
