# E-Commerce Readiness

## What exists now

| Capability | State |
|---|---|
| Product catalogue with variants | ✅ Built |
| Per-variant inventory and low-stock thresholds | ✅ Built |
| Pricing, compare-at, sale flags | ✅ Built (minor units) |
| SKUs and barcodes | ✅ Built |
| Collections, filtering, sorting, search | ✅ Built |
| Product reviews with moderation | ✅ Built |
| Size and fit guides | ✅ Built |
| Forms with storage, notifications, webhooks | ✅ Built |
| Analytics data layer with full e-commerce events | ✅ Built |
| Consent management | ✅ Built |
| Basket UI | ⚠️ Placeholder — renders, records the event, cannot hold items |
| Wishlist | ⚠️ Placeholder — records the event |
| **Cart, checkout, payments, orders** | ❌ Not implemented |
| Customer accounts | ❌ Not implemented |
| Discounts, gift cards | ❌ Not implemented |
| Shipping and tax calculation | ❌ Not implemented |
| Order tracking, returns, exchanges | ❌ Not implemented |
| Abandoned cart, loyalty, subscriptions | ❌ Not implemented |

**The placeholder controls are real, focusable, correctly labelled elements** that
announce their state honestly (*"Basket (0 items) — checkout is not yet available"*).
That keeps the header layout final and means adding a real basket is wiring, not
redesign.

---

## Three routes to a working checkout

### A. Stripe Checkout — fastest, lowest risk **← recommended first step**

You keep the catalogue and the storefront; Stripe hosts the payment page.

```
Add to cart  →  cart in a cookie or localStorage
Checkout     →  POST /api/checkout
                 └─ re-price every line from the database (never trust the client)
                 └─ create a Stripe Checkout Session
                 └─ redirect
Payment      →  Stripe's hosted page
Return       →  /order/success
Webhook      →  checkout.session.completed
                 └─ create the order, decrement variant inventory, send confirmation
```

**Why this one first.** Card data never touches your server, which keeps you in the
smallest possible PCI scope (SAQ A). Stripe handles 3-D Secure, Apple Pay, Google Pay,
Klarna, and fraud checks. You can be taking money in about two weeks.

**Cost:** 1.5% + 20p for UK cards. No platform fee.

**What you must build:** a `customers` collection, an `orders` collection, the cart, the
checkout route, the webhook handler, and the confirmation email.

> **Two rules that are not optional.** Re-price every line from the database at
> checkout — a client-supplied price is a free-money bug. And make the webhook handler
> idempotent, keyed on the Stripe event ID; webhooks are delivered more than once.

### B. Medusa — full open-source commerce engine

Medusa runs alongside as a headless commerce backend. Products sync from Payload (or
move to Medusa entirely) and it provides cart, checkout, orders, discounts, gift cards,
returns, exchanges, tax, and shipping out of the box.

**Choose it when** you need real order management — partial refunds, exchanges, multiple
fulfilment locations — and are prepared to run and maintain a second service.

**Cost:** hosting only, no licence.

**Trade-off:** two systems means two sources of truth for products. Decide which one
owns the catalogue and sync one way, or the data will drift.

### C. Shopify headless

Keep this front end; let Shopify's Storefront API own the cart and checkout.

**Choose it when** the commercial requirements — multi-currency, international tax,
fraud, existing Shopify operations — outweigh the fee.

**Cost:** $39+/mo plus **2.9% + 30¢ per transaction**.

---

## Recommended sequence

**Phase 1 — take money (2–3 weeks)**
Stripe Checkout · `customers` and `orders` collections · cart · confirmation email ·
`purchase` event on the data layer

**Phase 2 — reduce support load (2–3 weeks)**
Customer accounts and order history · order tracking · a returns request form (the form
builder already covers this) · discount codes

**Phase 3 — grow (4–6 weeks)**
Abandoned cart recovery (the Klaviyo integration point already exists) · wishlist tied
to accounts · gift cards · loyalty · Buy Now Pay Later (Klarna and Clearpay are both
Stripe payment methods, so this is largely configuration)

**Phase 4 — scale**
Multi-currency · international tax (TaxJar or Stripe Tax) · warehouse/3PL integration ·
subscriptions

---

## Integration points already in place

These exist so the above is wiring rather than surgery:

- `forms.integrations.webhookUrl` — POSTs submissions as JSON to Klaviyo, a CRM, or
  Zapier
- `forms.integrations.listId` — the marketing list a signup should join
- `forms.integrations.conversionEventName` — the data-layer event name
- `tracking-scripts` — Klaviyo, Mailchimp, and chat tools are presets already
- `lib/analytics.ts` — every checkout and purchase event is already named and typed
- `products.variants[].inventory` — the field a fulfilment webhook decrements
- `reviews.verifiedPurchase` — flips automatically once orders exist
- The **Restock notification** form is already seeded

---

## Data model to add

```
customers          email · passwordHash · name · addresses[] · marketingConsent
                   ↳ SEPARATE from `users`. A compromised customer account must
                     never be escalatable into CMS access.

orders             orderNumber · customer→ · email · status
                   lineItems[] { product→, variantSku, title, quantity,
                                 unitPrice, lineTotal }   ← price SNAPSHOT
                   subtotal · shipping · tax · discount · total
                   shippingAddress · billingAddress
                   paymentIntentId · fulfilmentStatus · trackingNumber

discounts          code · type · value · minimumSpend · usageLimit
                   startsAt · endsAt · appliesTo[]
```

**Line items store a price snapshot, not a reference.** An order must show what the
customer actually paid, forever, regardless of what the product costs today. This is
both an accounting requirement and a consumer-law one.

---

## Before you take a single real payment

- [ ] Terms and conditions drafted by a qualified lawyer
- [ ] Privacy policy that matches what the system actually does
- [ ] Returns policy meeting or exceeding statutory rights (14-day distance-selling
      cancellation in the UK/EU, separate from any goodwill window)
- [ ] Registered company and a real trading address published
- [ ] VAT registration if applicable
- [ ] Every product price, description, and material claim verified
- [ ] Every placeholder testimonial and profile removed or replaced
- [ ] PCI scope confirmed — use hosted checkout and stay in SAQ A
- [ ] Penetration test
- [ ] 2FA on every CMS account
- [ ] A tested backup and restore
- [ ] `docs/PRE-LAUNCH-CHECKLIST.md` complete
