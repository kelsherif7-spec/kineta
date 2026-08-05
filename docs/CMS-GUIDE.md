# CMS Administrator Guide

Written for someone who has never used this system and does not write code. Nothing in
here requires a developer.

---

## Signing in

Go to **`/admin`** and sign in with your email and password.

Sessions last 8 hours. After five wrong passwords the account locks for 15 minutes — if
that happens, wait it out or ask a Super Administrator to unlock you.

**Forgot your password?** Use the reset link on the sign-in page.

The first thing you see is **Today** — counts of products out of stock, reviews waiting
for approval, new enquiries, and pages still in draft. Each one links straight to the
filtered list.

---

## How the site is organised

| Area | What's in it |
|---|---|
| **Commerce** | Products · Collections · Size guides · Product reviews |
| **Content** | Pages · Journal · Journal categories · Media library · FAQs · Testimonials |
| **Marketing** | Forms · Form submissions · Tracking & scripts · Announcement bar |
| **Configuration** | Site settings · Navigation · SEO defaults · Cookie consent |
| **Administration** | Team · Redirects · Activity log |

---

## Products

### Adding a product

**Commerce → Products → New.**

**1. Details tab**
- **Product name** — style name then garment type: "Ascent Seamless Legging"
- **Short description** — one or two lines. Appears on cards, in search results, and in
  social previews.
- **Full description** — lead with what it does for the wearer, then the detail.
  **Write it yourself.** Never paste another brand's copy.
- **Department**, **Category**, **Built for** — these drive the filters
- **Collections** — which collection pages it appears on. A product can be in many.

**2. Media tab**
Drag to reorder. **The first image is the one on cards and shared to social.** Aim for:
full-length on model → back view → fabric detail → flat lay.

Tag each image with the colour it shows. Then, when a shopper picks that colour, the
gallery filters to it automatically.

**3. Pricing & variants tab**

> **Prices are in pence.** `6800` = £68.00. This avoids rounding errors.

- **Colours** — name plus a hex swatch value. Two hex values for marls.
- **Sizes offered** — tick every size you make it in
- **Variants** — one row per colour + size you actually sell

**Stock lives on the variant, not the product.** That is how size M in Slate can sell
out while Black stays available. The collapsed row shows colour, size, SKU, and stock —
low stock in amber, sold out in red — so you can scan 48 rows without opening any.

The product's price and in-stock status recalculate from the variants when you save.

**4. Fabric & care tab**
Fibre content is a **legal labelling requirement** — percentages must total 100.

The **fit notes** field does more to reduce returns than anything else on the page. Be
honest: *"Runs small in the waist — size up if you are between sizes."*

Under Responsible materials, tick **"Backed by supplier documentation"** only when you
hold that documentation. Unticked claims render with a visible "pending verification"
note, and appear in the pre-launch report.

**5. Related tab** — you may also like · complete the set · accessories

**6. SEO tab** — optional. Leave it blank and sensible defaults are used.

Then **Save** (draft) and **Publish** when ready.

### Scheduling a launch

Set **Launch date** to a future moment and publish. The product stays hidden until then.

### Duplicating

Open a product → **⋯ → Duplicate**. Change the name, slug, SKUs, and images. Much
faster than starting fresh for a colourway addition.

### Archiving

Set **Availability → Archived**, or unpublish. Don't delete — deleting breaks any link
anyone ever shared, and loses the history.

### Updating stock

Commerce → Products → open → **Pricing & variants** → change the number in the variant
row → Save.

Set **Low stock at** to the point where you want "Only a few left" to show — 5 is a
sensible default.

### Putting something on sale

1. Set **Compare-at price** to the price it genuinely sold at
2. Tick **Currently on sale**
3. Set **Card badge → Sale**

> **Only use a compare-at price the item actually sold at.** Inflated reference prices
> are unlawful in the UK and EU and are actively enforced against.

---

## Collections

**Commerce → Collections.**

Two ways products get in:

- **Assigned on the product** — you pick them by hand
- **By a rule** — e.g. "anything tagged running", "anything launched in the last 45
  days". Rule-based collections keep themselves up to date. This is how New Arrivals
  and Sale stay correct without anyone maintaining them.
- **Both** — a product qualifies either way

**Pin to the top** forces specific products to lead the grid regardless of sort order.

The **Introduction** field appears above the grid and is the main SEO copy for the page.
Write it for the shopper — mention two or three specific products by name and link
them.

---

## Pages and the section builder

**Content → Pages.** Every page is built by stacking sections.

### Working with sections

| Action | How |
|---|---|
| Add | **Add section** at the bottom, pick from the list |
| Reorder | Drag the handle on the left |
| Duplicate | **⋯ → Duplicate** |
| Remove | **⋯ → Remove** |
| Collapse | Click the section title |

### Section settings

Every section has a collapsed **Section settings** panel:

- **Background** — none, chalk, ink, moss, signal, or an image
- **Width** — contained, wide, full, or narrow reading width
- **Text alignment**, **space above**, **space below**
- **Anchor ID** — lets you link straight to the section (`#sizing`)
- **Visibility** — hide, show on mobile/desktop only, **show from** and **hide after**

**Scheduling is the useful one.** Set a sale banner to appear at midnight on Friday and
disappear on Monday, and it will — no one has to be awake.

### Reordering the homepage

1. Content → Pages → **Home**
2. Drag sections into the order you want
3. **Preview** to check
4. **Publish**

Changes are live within an hour, or immediately if on-demand revalidation is set up.

### Choosing the right section

| You want to… | Use |
|---|---|
| Open a page with a big image | Hero banner |
| Show specific products | Featured products |
| Show a collection that stays fresh | Featured products → *by a rule* |
| Link to several collections | Collection grid |
| "Shop by activity" | Shop-by-activity tiles |
| Tell the brand story | Brand story |
| List benefits with icons | Value proposition |
| Explain fabrics | Performance technology |
| Materials position | Responsible materials |
| Customer quotes | Testimonials |
| Real reviews | Product reviews |
| Community photos | Community gallery |
| Capture emails | Newsletter signup |
| A discount code | Promotional offer |
| Count down to a launch | Countdown timer |
| Answer questions | FAQ accordion |
| A form | Form |

---

## Navigation

**Configuration → Navigation.**

Four tabs: **Main menu**, **Mobile**, **Utility**, **Footer**.

Each top-level item can be:
- **Just a link**
- **Dropdown** — one column
- **Mega menu** — several columns plus image panels

Give even dropdown items a destination — some people click rather than hover, and touch
devices need it.

**Leave "Use the main menu on mobile" ticked** unless the phone menu genuinely needs to
differ. Two menus drift apart.

---

## Media library

**Content → Media.**

**Alt text is required.** Describe what the image shows and why it matters, in a
sentence: *"Runner in the Meridian Jacket on a wet city street at dusk."* Not "jacket",
and never "image of…". For purely decorative images, type a single space.

**Set the licence** on every file — owned, licensed stock, used with permission, or
placeholder. Files still marked **Placeholder** appear in the pre-launch checklist.

**Focal point** — click on the image to set it. The site keeps that point in frame when
cropping for different shapes, so a landscape hero cropped for a phone keeps its subject.

Seven sizes are generated automatically. Upload the largest version you have.

Accepted: JPG, PNG, WebP, AVIF, MP4, WebM, PDF. **SVG is deliberately not accepted** —
it can carry executable code.

---

## Journal

**Content → Journal → New.**

- **Excerpt** — two sentences, appears on cards and in search results
- **Featured image** — 3:2
- **Content** — usually a series of Text blocks with images between them
- **Products mentioned** — renders a shoppable strip at the end of the post
- **Reading time** — leave blank to calculate automatically

Set **Publish date** to the future and publish to schedule it.

---

## FAQs and testimonials

**FAQs** are written once and reused — on the FAQ page, on product pages, and in any
FAQ section. **Answer the question fully in the first sentence**; that is what makes
the FAQ structured data valid.

**Testimonials** are marketing quotes and are **not** product reviews. Anything with
**"Illustrative placeholder"** ticked renders with a visible label on the site. Untick
it only for a real, consented quote you hold a record of.

> Presenting invented quotes as genuine customer feedback is a misleading commercial
> practice. The label is what keeps the demo content honest.

**Product reviews** (Commerce → Product reviews) are separate, arrive from the
storefront, and need approving before they appear. Only approved reviews ever produce
star ratings in Google.

---

## Forms

**Marketing → Forms.**

Build a form by adding fields. Each has a **field key** (lowercase, no spaces — this is
what appears in the export) and a **label** (what people read).

**Conditional fields** — show a field only when another has a particular value.

**Emails** — set who gets notified, and optionally an autoresponder.

**Spam protection** — the honeypot works with no configuration and no visitor friction.
CAPTCHA needs Turnstile keys in the environment.

### Exporting submissions

Marketing → Form submissions → filter → select → **Export**. Choose CSV.

> Submissions contain personal data. Delete them on the schedule set out in your privacy
> policy.

---

## Tracking scripts

**Marketing → Tracking & scripts.** Requires the Marketing Manager or Super
Administrator role.

### Adding one

1. **New**
2. **Name** — something a colleague will understand in six months: *"GA4 — main
   property"*
3. **Tool** — pick it. The ID field relabels itself and tells you where to find the
   value.
4. **Paste the ID only** — not the whole snippet. If you paste a snippet, the form will
   tell you.
5. **Where it loads** — follow the vendor's instructions
6. **Where it runs** — every page, selected page types, or specific pages
7. **Consent category** — see below
8. **Schedule** — set an end date for campaign pixels so they clean themselves up
9. **Save**, then tick **Active**

### Consent categories

| Category | Loads |
|---|---|
| Strictly necessary | Always |
| Functional | After the visitor accepts Functional |
| Analytics | After the visitor accepts Analytics |
| Advertising | After the visitor accepts Advertising |

> **Do not mark an advertising pixel as "strictly necessary" to dodge the banner.** It
> is unlawful in the UK and EU and it is the first thing an investigation looks at.

### Custom code

Only a Super Administrator can save raw code. Anything pasted there runs in every
visitor's browser and can read whatever is on the page, including what people type into
forms. Use a preset wherever one exists.

### Testing

1. Open the site in a private window
2. Open DevTools → Network
3. **Accept cookies** — nothing non-essential loads before you do
4. Filter for the vendor's domain

---

## Site settings

**Configuration → Site settings.**

- **Brand** — name, tagline, logos, favicon
- **Colours** — every colour on the site. The **Readability check** below the swatches
  shows live contrast ratios and flags anything that fails.
- **Typography** — fonts, weight, letter spacing, base size, heading scale
- **Header & footer** — layout, sticky, transparent-over-hero, search
- **Contact & social**
- **Store** — currency, number format, measurements, free-shipping threshold, shipping
  and returns messages

> Colour and font changes apply across the whole site immediately. Check the Readability
> figures before saving.

---

## Publishing

| Status | Meaning |
|---|---|
| **Draft** | Only visible to signed-in staff |
| **Published** | Live |

Work autosaves as you type. **Preview** shows the page as it will look, at phone,
tablet, laptop, or desktop size.

To schedule: set the publish date to the future and publish.

**Version history** is under **⋯ → Versions**. Compare any two, and restore an older one.

---

## Redirects

**Administration → Redirects.**

When you rename a published page, a redirect is created **automatically** — this is the
one nobody remembers to do by hand.

Add one manually when you retire a product, move a URL from an old site, or need a short
link for a campaign.

Use **301** for permanent moves (passes SEO value) and **302** for temporary ones.

---

## Team and permissions

**Administration → Team.** Super Administrator only.

| Role | Can |
|---|---|
| **Super Administrator** | Everything, including users and raw tracking code |
| **Store Administrator** | Products, collections, pages, promotions |
| **Content Administrator** | Pages, journal, media, SEO, navigation |
| **Merchandiser** | Products, collections, inventory, pricing |
| **Marketing Manager** | Campaigns, banners, SEO, tracking, forms |
| **Editor** | Create and edit content; cannot publish or reach settings |
| **Reviewer** | Approve content before publication |

Roles stack — someone can be both a Merchandiser and a Marketing Manager.

**To suspend someone**, untick **Account active** rather than deleting them. Deleting
removes their name from everything they authored.

---

## Activity log

**Administration → Activity log.** Who changed what, and when — including which fields
changed and any draft→published transition. Read-only, and nobody can edit it.

---

## Troubleshooting

**My change isn't on the live site.**
Did you Publish, or only Save? Pages cache for up to an hour. Hard-refresh
(Ctrl/Cmd+Shift+R).

**A product isn't showing in a collection.**
Check it is Published, its launch date is not in the future, it is assigned to that
collection (or matches the rule), and that you are not looking at a filtered view.

**"Add to basket" is greyed out.**
The selected size is out of stock in that colour, or no size is selected. Check the
variant's stock number.

**A tracking script isn't firing.**
Is it ticked **Active**? Have you accepted cookies in that browser? Is the scope right
for the page you are on? Is the schedule current?

**An image looks wrong on mobile.**
Set a focal point in the media library, or upload a portrait crop into the hero's
**Mobile image** field.

**I can't see a section of the CMS.**
Your role does not include it. Ask a Super Administrator.

**A save fails with a validation error.**
Red text under the field explains why. Check the tabs — the problem may be on one you
have not opened.

---

## Getting help

- Field descriptions in the CMS explain most things at the point of use
- `docs/` in the repository has the technical detail
- `docs/PRE-LAUNCH-CHECKLIST.md` before going live
