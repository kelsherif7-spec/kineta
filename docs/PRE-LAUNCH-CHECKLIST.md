# Pre-Launch Checklist

> **KINETA is a fictional brand and this site is seeded with illustrative content.**
> Every item below is a real blocker. Several are legal obligations, not
> recommendations.

---

## 1. Brand and legal identity — **blocking**

- [ ] Trade mark clearance for the name in every market you will sell into, Nice
      classes 25 and 35, by a qualified attorney
- [ ] Domain and social handles secured
- [ ] Company registered
- [ ] **Registered trading address published** — a legal requirement for selling online
      in the UK, EU, and most other markets. Site settings → Contact → Registered
      address, then untick **"This address is a placeholder"**.
- [ ] Company number and registered office in the footer legal note
- [ ] VAT registration if applicable

Every placeholder is marked `[PLACEHOLDER]` in the CMS. Search for it.

---

## 2. Legal documents — **blocking, and none can be reused from elsewhere**

Each of these is currently marked **"placeholder text awaiting legal review"**, which
renders a visible banner on the page. Do not untick that box until a qualified lawyer
has approved the wording for every market you sell into.

- [ ] **Privacy policy** — controller identity, what you collect, lawful basis per
      purpose, retention periods, processors, international transfers, data subject
      rights and how to exercise them
- [ ] **Terms and conditions** — contract formation, pricing, delivery and risk,
      cancellation, liability, IP, governing law
- [ ] **Returns and exchanges** — must meet or exceed the statutory 14-day
      distance-selling cancellation right in the UK/EU, which is separate from any
      goodwill window you offer
- [ ] **Shipping and delivery** — must match your actual carrier contracts
- [ ] **Cookie policy** — every individual cookie, its provider, purpose, and duration
- [ ] **Accessibility statement** — only after a real audit; see §7

> A borrowed or generic privacy policy provides no protection and is itself a
> regulatory exposure.

---

## 3. Product content

- [ ] Every product replaced with real products, or removed
- [ ] Every price verified
- [ ] Every compare-at price is a price the item **genuinely sold at** — inflated
      reference prices are unlawful in the UK and EU
- [ ] Fibre composition verified against supplier documentation and totalling 100%
      (a legal labelling requirement)
- [ ] Care instructions verified
- [ ] Every SKU and barcode real and unique
- [ ] Opening stock levels correct
- [ ] Size guides verified against actual graded specs
- [ ] Fit notes reflect real wear testing

---

## 4. Sustainability and material claims — **blocking**

Environmental claims are actively enforced against by the CMA (UK), under the EU Green
Claims Directive, and by the FTC (US).

- [ ] Every recycled-content percentage evidenced by supplier documentation
- [ ] Every claim ticked **"Backed by supplier documentation"** only where you hold it
- [ ] Every unticked claim removed or substantiated (unticked claims render with a
      visible "pending verification" note — that is a stopgap, not a solution)
- [ ] Packaging claims verified
- [ ] Nothing anywhere says: carbon neutral · zero impact · eco-friendly ·
      100% sustainable · environmentally perfect
- [ ] The verification notice on the sustainability page removed **only** once every
      claim above is evidenced
- [ ] Whole materials position reviewed against the CMA Green Claims Code, or your
      market's equivalent

---

## 5. People, quotes, and images — **blocking**

- [ ] **All five placeholder testimonials removed or replaced** with real, consented
      quotes you hold a record of. Presenting invented quotes as genuine customer
      feedback is a misleading commercial practice.
- [ ] **All ambassador and instructor profiles replaced** with real people holding
      signed likeness releases
- [ ] The **"Illustrative placeholder"** checkbox unticked only where genuinely true
- [ ] Every UGC image has written permission recorded — reposting a customer photo
      without it is copyright infringement
- [ ] Every store-locator entry is a real address, or the section is removed
- [ ] Press logos only where you have permission and the coverage actually ran

### Media library — **read this one carefully**

The site now ships **real stock photography from Pexels** (109 images), applied by
`npx tsx src/seed/apply-photos.ts`. The Pexels Licence permits commercial use with no
attribution and no permission needed.

**That covers copyright. It does not cover likeness.**

Using a photograph of an identifiable person to advertise a product is commercial use
of that person's image, and in the UK, EU, and US that normally requires a signed model
release. Pexels does not provide model releases and does not promise the photographer
obtained one. The same applies to recognisable private property and to visible
trademarks in shot.

- [ ] **Replace every photograph containing an identifiable person** before trading —
      with commissioned photography, or images from an agency that supplies releases
      (Getty, Adobe Stock, Stocksy)
- [ ] Product images replaced with photographs of **your actual products**. A stock
      photo of unbranded leggings standing in for a named product you sell is
      misleading, regardless of the licence.
- [ ] Zero files remaining with licence **"Placeholder"** — the admin dashboard shows a
      live count (2 remain: the generated wordmark logos, which are correct as-is)
- [ ] Every image has alt text describing the *final* photograph
- [ ] Licence and credit recorded for every file
- [ ] Real logo, alternate logo, and favicon uploaded
- [ ] 1200×630 social sharing image uploaded

---

## 6. Technical

- [ ] Postgres, not SQLite
- [ ] **Media on S3 or R2** — local disk does not survive a redeploy
- [ ] `push: false` and real migrations
- [ ] `PAYLOAD_SECRET` unique to production
- [ ] `NEXT_PUBLIC_SERVER_URL` set to the real https origin
- [ ] Email configured — password resets and form notifications otherwise only log to
      console
- [ ] Seeded admin password changed
- [ ] **2FA enabled**, Super Administrators first
- [ ] Every team account created with the least role that does the job
- [ ] Automated backups running, **with a tested restore**
- [ ] Uptime and error monitoring
- [ ] Cloudflare or equivalent in front of the origin
- [ ] Content-Security-Policy generated from the enabled script list
- [ ] Penetration test completed and findings closed

---

## 7. Accessibility

- [ ] Third-party audit completed
- [ ] Screen-reader testing on real devices — NVDA, JAWS, VoiceOver, TalkBack
- [ ] **Testing with disabled users**
- [ ] Findings fixed, or listed honestly in the statement
- [ ] Accessibility statement rewritten with **specific, real** known limitations
- [ ] Named contact and response commitment in place

---

## 8. SEO and analytics

- [ ] **Configuration → SEO defaults → "Allow search engines to index this site" is ON**
      (and OFF on staging)
- [ ] Every page has a unique title and description
- [ ] `sitemap.xml` submitted to Google Search Console
- [ ] Search Console and Bing Webmaster verified
- [ ] Analytics configured and **enabled** — every seeded tracking script is disabled
      and uses an example ID
- [ ] Example tracking scripts deleted
- [ ] Consent categories reviewed by your lawyer
- [ ] Cookie banner wording reviewed
- [ ] Rich Results Test passes on a product, a post, and the FAQ page
- [ ] **No `AggregateRating` anywhere without real approved reviews**
- [ ] Redirects in place from any predecessor site

---

## 9. Commerce — if you are taking payments

See `docs/ECOMMERCE-ROADMAP.md`. The basket is a placeholder and cannot take an order.

- [ ] Checkout implemented and tested end to end
- [ ] Payment provider live, not in test mode
- [ ] Order confirmation emails
- [ ] PCI scope confirmed — hosted checkout keeps you in SAQ A
- [ ] Tax calculation correct for every market
- [ ] Shipping rates match your carrier contracts
- [ ] Refund and cancellation flows tested
- [ ] Customer data retention and erasure workflows built

---

## 10. Final pass

- [ ] Search the whole site for `[PLACEHOLDER]` — zero results
- [ ] Search for "fictional", "illustrative", "example" — zero unintended results
- [ ] The demonstration notice in the footer removed (it renders while
      `addressIsPlaceholder` is ticked)
- [ ] Every `example.com` and `.example` address replaced
- [ ] Lighthouse ≥ 90/90/90/95 on production
- [ ] Full manual test plan walked — `docs/TESTING.md`
- [ ] Browser matrix covered
- [ ] Tested on a real phone on a real mobile connection
- [ ] A colleague who has never seen the site can find a product, choose a size, and
      reach checkout without asking a question

---

## The honest summary

This build gives you a complete, working storefront and CMS. What it cannot give you is
**verification** — of your materials, your suppliers, your legal position, your
accessibility conformance, or your customers' actual words.

Every placeholder on this site is labelled as one, in the CMS and on the page. That is
deliberate: it is far easier to ship an unverified claim by accident than most people
expect, and the labels are there to make it hard.
