# Testing Checklist

## What has actually been verified

Run against a production build (`npm run build && npm run start`) on this machine.

| Check | Result |
|---|---|
| TypeScript — strict, no errors | ✅ |
| Production build | ✅ 69 pages prerendered |
| Seed from empty database | ✅ 111 media, 15 products, 14 collections, 13 pages, 10 posts, 14 FAQs |
| Seed is idempotent on re-run | ✅ |
| All primary routes return 200 | ✅ |
| Unknown route returns **404**, not a soft 404 | ✅ |
| Exactly one `<h1>` per page | ✅ verified on 6 route types |
| Heading order (no skipped levels) | ✅ home: 1×h1, 16×h2, 30×h3 |
| Title template does not double the brand | ✅ |
| Canonical URL present and correct | ✅ |
| Filtered listing is `noindex, follow` | ✅ |
| `sitemap.xml` — 61 URLs, excludes noindex | ✅ |
| `robots.txt` blocks admin, API, search, facets | ✅ |
| Product JSON-LD — Product, AggregateOffer, Breadcrumb, FAQ | ✅ |
| **`AggregateRating` absent with no approved reviews** | ✅ |
| Real price range and availability in schema | ✅ £68.00, InStock |
| Variant selection enables the CTA | ✅ |
| Out-of-stock size disabled and labelled | ✅ "XXS — out of stock in this colour" |
| Colour and size legends update on selection | ✅ "Colour: Ink" / "Size: M" |
| Cookie banner — Accept / Reject / Choose equal prominence | ✅ |
| Mega menu triggers carry `aria-expanded` | ✅ |
| Announcement bar dismissible | ✅ |
| Admin panel loads | ✅ |
| Form validation rejects missing/invalid/off-allow-list values | ✅ 422 with per-field messages |
| Honeypot and fast-fill return fake success | ✅ |
| 8 validation failures do **not** lock out a legitimate user | ✅ |
| Stored-submission rate limit engages at 6 | ✅ 429 |
| Public API: users / form-submissions / activity-log | ✅ all 403 |
| `costPrice` never in a public API response | ✅ |

**Not yet done:** browser matrix, screen readers, real devices, Lighthouse on
production hardware, load testing, penetration testing.

---

## Manual test plan

### Navigation

- [ ] Desktop: every top-level item, dropdown, and mega menu opens
- [ ] Mega menu closes on Escape and returns focus to its trigger
- [ ] Mega menu closes when focus leaves it
- [ ] Mobile drawer opens, sections expand, body scroll is locked
- [ ] Drawer closes on navigation
- [ ] Header transparency: transparent over the hero, solid after scrolling
- [ ] Footer links all resolve
- [ ] Breadcrumbs correct on product, collection, page, post
- [ ] Last breadcrumb is text with `aria-current`, not a link

### Search

- [ ] Empty state shows suggestions
- [ ] Results span products, collections, journal, FAQs
- [ ] No-results state offers a route forward
- [ ] Enter submits; works with JavaScript disabled (native GET)
- [ ] Page is `noindex`

### Filtering and sorting

- [ ] Each filter type narrows correctly
- [ ] Multiple filters combine
- [ ] Active filter chips appear and remove individually
- [ ] Clear all resets but keeps sort
- [ ] Filters are in the URL and survive a refresh
- [ ] Back button steps through filter states
- [ ] Every sort option changes the order
- [ ] Pagination works; page 2 self-canonicalises
- [ ] Facets only offer values that return results
- [ ] Mobile: filter sheet opens, footer shows the live count
- [ ] Empty result state offers "clear filters"

### Product page

- [ ] Gallery: desktop rail, mobile swipe with dot indicator
- [ ] Choosing a colour filters the gallery *and* recalculates sizes
- [ ] A size unavailable in the new colour is deselected
- [ ] Disabled sizes announce why
- [ ] Quantity clamps 1–10
- [ ] CTA states: "Select a size" → "Add to basket" → "Out of stock"
- [ ] Low-stock message appears at or below the threshold
- [ ] Sticky mobile bar appears only after the real CTA scrolls away
- [ ] Sticky bar button scrolls **and moves focus** to the real CTA
- [ ] Size guide anchor scrolls with header offset
- [ ] cm/inch toggle converts, including ranges
- [ ] Reviews show a genuine empty state, never a placeholder rating
- [ ] Unsubstantiated material claims show "pending verification"

### Forms

- [ ] Required fields block submission
- [ ] Email validation rejects malformed addresses
- [ ] Conditional fields appear and disappear
- [ ] Errors announce and focus moves to the first invalid field
- [ ] Success state replaces the form
- [ ] Submission appears in the CMS with UTM attribution
- [ ] Honeypot: a filled hidden field returns fake success
- [ ] Timing: submitting in under 2.5s returns fake success
- [ ] Rate limit: a 6th **stored** submission in a minute returns 429
- [ ] Eight validation failures in a row do not lock the visitor out

### CMS

- [ ] Create, edit, duplicate, archive a product
- [ ] Variant row labels show stock at a glance
- [ ] Price recalculates from variants on save
- [ ] Scheduled launch stays hidden until its date
- [ ] Add, reorder, duplicate, remove, hide a page section
- [ ] Schedule a section — appears and disappears on time
- [ ] Device targeting works at each breakpoint
- [ ] Live preview renders at all four sizes
- [ ] **Renaming a published page auto-creates a 301**
- [ ] Contrast report updates live and flags failures
- [ ] Version history compares and restores

### Permissions

Create one user per role and confirm:

- [ ] Editor cannot publish
- [ ] Merchandiser cannot see Pages
- [ ] Marketing Manager **can** create a tracking script but **cannot** edit custom code
- [ ] Only Super Admin sees Team
- [ ] Only Super Admin / Merchandiser sees cost price
- [ ] A non-super user **cannot** grant themselves `superAdmin`
- [ ] The last Super Admin cannot remove their own role
- [ ] Activity log records who changed what
- [ ] Activity log cannot be edited by anyone

### Tracking and consent

- [ ] Before consent: **no** third-party requests
- [ ] Accept all → analytics and advertising scripts load
- [ ] Reject all → still nothing loads
- [ ] Choose → only ticked categories load
- [ ] Choice persists across a reload
- [ ] Footer link reopens the banner
- [ ] Disabled script never renders
- [ ] Expired schedule never renders
- [ ] Page-scoped script loads only on its pages
- [ ] `consent_update` pushed to the data layer
- [ ] Analytics events fire only after consent

### Responsive

Test 320 · 375 · 390 · 414 · 768 · 1024 · 1280 · 1440 · 1920.

- [ ] **No horizontal scroll at any width** — check the product page and comparison table
- [ ] Product cards readable at 320px
- [ ] Text never needs zooming
- [ ] Tap targets ≥ 44px
- [ ] Wide tables scroll inside their own container
- [ ] Comparison table becomes cards below 640px
- [ ] Forms usable one-handed
- [ ] Sticky bar clears the iOS home indicator

### Accessibility

See `docs/ACCESSIBILITY.md` for the full plan.

- [ ] Complete a purchase flow with the mouse unplugged
- [ ] Focus visible on every control, including dark sections
- [ ] Skip link works
- [ ] 200% and 400% zoom at 320px
- [ ] `prefers-reduced-motion` stops the rotator and the hero video
- [ ] VoiceOver / NVDA / TalkBack pass
- [ ] axe DevTools: zero violations

### Browsers

| Browser | Priority | Watch for |
|---|---|---|
| Chrome (desktop + Android) | Critical | Baseline |
| Safari 17+ (macOS) | Critical | `svh`, `object-position`, scroll-snap |
| **Mobile Safari (iOS 16+)** | **Critical** | 16px input zoom, `100svh`, safe-area insets, momentum scrolling |
| Edge | High | Chromium — expect parity |
| Firefox | High | Scroll-snap, `text-wrap: balance` |
| Samsung Internet | Medium | |

### Error and edge states

- [ ] 404 returns a real 404 status
- [ ] Collection with no products
- [ ] Filters matching nothing
- [ ] Product with one image
- [ ] Product with one colour, one size
- [ ] Every variant out of stock
- [ ] Product with no reviews
- [ ] Journal with no posts
- [ ] Very long product name
- [ ] Very long collection description
- [ ] Missing image (fallback)
- [ ] Form submission when the database is unreachable

### Security

- [ ] `/admin` redirects to login when signed out
- [ ] Draft content invisible to anonymous users, including by direct ID via the API
- [ ] Reviewer emails never in an API response
- [ ] Cost price never in a public API response
- [ ] `javascript:` in a link URL is rejected at save
- [ ] Crafted filter values are ignored, not passed to the query
- [ ] SVG upload rejected
- [ ] Six failed logins lock the account
- [ ] Security headers present

### Performance

```bash
npm run build && npm run start
npx lighthouse http://localhost:3000 --view            # mobile — the one that counts
npx lighthouse http://localhost:3000/products/ascent-seamless-legging --view
npx lighthouse http://localhost:3000/collections/running --view
```

- [ ] Performance ≥ 90 (mobile, throttled)
- [ ] Accessibility ≥ 90
- [ ] Best Practices ≥ 90
- [ ] SEO ≥ 95
- [ ] No image served larger than its rendered size
- [ ] No layout shift on load

### SEO

- [ ] Every page has a unique title and description
- [ ] [Rich Results Test](https://search.google.com/test/rich-results) passes on a
      product, a post, and the FAQ page
- [ ] **No `AggregateRating` anywhere without real approved reviews**
- [ ] `sitemap.xml` valid, excludes noindex
- [ ] Open Graph preview correct in the
      [Facebook debugger](https://developers.facebook.com/tools/debug/)
- [ ] Staging kill switch produces a site-wide noindex

---

## Suggested automation

Not implemented — this is the recommendation.

```bash
npm i -D vitest @playwright/test @axe-core/playwright
```

- **Unit** (Vitest): `formatPrice`, `slugify`, `contrastRatio`, `isBlockVisible`,
  `parseFilters`, `buildMetadata`, `productSchema` — especially the case where
  `AggregateRating` must be absent
- **Integration**: form submission validation, access control per role
- **E2E** (Playwright): browse → filter → product → select variant → add to basket;
  consent flows; CMS publish flow
- **Accessibility**: axe on every route type, in CI
