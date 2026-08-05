# Phase 4 — Design System

Direction: **Performance Editorial**. See `docs/BRAND.md` § 3 for why it was chosen
over Wellness Lifestyle.

Every value below is editable from **Site Settings** in the CMS and is written into CSS
custom properties on `<html>` at request time (`src/lib/theme.ts`). Components never
hard-code a colour or a size — they consume `var(--colour-signal)` and inherit whatever
an editor has set.

---

## Colour

| Token | Hex | Role |
|---|---|---|
| **Ink** | `#111318` | Body text, dark sections, header, primary UI. A blue-shifted near-black — a true `#000` reads harsh against a warm ground. |
| **Chalk** | `#F6F4F0` | Default page background. Warm off-white; removes the clinical edge of pure white and is easier on long reading. |
| **Signal** | `#FF4A1C` | The accent. Primary buttons, links, sale badges, focus rings. **Used sparingly — it works because it is rare.** |
| **Moss** | `#1F3D2B` | Secondary ground. Responsible-materials sections and the footer. Deep enough to carry white text. |
| **Grey** | `#6E7280` | Secondary text, borders, disabled states. |
| **Success** | `#1F7A4D` | Confirmations, "verified purchase", in-stock. |
| **Warning** | `#B4731A` | Low stock, unverified claims, placeholder notices. |
| **Error** | `#C0392B` | Validation, out of stock. |

### Derived automatically

`--colour-on-signal`, `--colour-on-ink`, `--colour-on-moss` are **computed**, not
configured: `bestForeground()` picks whichever of ink or white has the higher contrast
ratio against the chosen background. An editor who changes the accent to pale yellow
gets black button text without having to think about it.

Also derived: `--colour-line` (12% ink), `--colour-line-strong` (24%),
`--colour-scrim` (55%), `--colour-muted` (62%), `--colour-surface` (4%).

### Contrast

| Pair | Ratio | WCAG |
|---|---|---|
| Ink on Chalk | 16.4:1 | AAA |
| Grey on Chalk | 4.7:1 | AA |
| Chalk on Ink | 16.4:1 | AAA |
| White on Signal | 3.5:1 | AA large / UI only |
| Ink on Signal | 6.0:1 | **AA — chosen automatically** |
| Chalk on Moss | 11.2:1 | AAA |
| Signal on Chalk | 3.4:1 | AA large |
| Error on Chalk | 5.1:1 | AA |

The admin panel shows these live as the palette is edited (`ContrastReport`), and
flags anything below AA. Nothing is blocked — an editor may have a good reason for a
low-contrast decorative pairing — but the number is in front of them at the moment they
choose. Guidance beats a locked door.

---

## Typography

| | Face | Why |
|---|---|---|
| **Display** | **Archivo** (variable, 400–800) | A grotesque with enough width variation to set large editorial headlines with tight tracking. Reads athletic without being a sports cliché. |
| **Body** | **Instrument Sans** (400–600) | Neutral, high x-height, excellent at 16px. Distinct enough from the default system stack that the page does not read as an unstyled template. |

Both are self-hosted by `next/font`, which removes the render-blocking request to
Google's CDN and the layout shift with it.

### Scale

Base 16px (never lower — anything smaller makes iOS Safari zoom on form focus, and
fails WCAG 1.4.4). Major-third ratio, 1.250. Every step is `clamp()`-based fluid type
that interpolates between phone and desktop, so headlines never need a breakpoint
override.

| Token | Phone → Desktop | Use |
|---|---|---|
| `--text-xs` | 12.5px | Legal, captions |
| `--text-sm` | 14px | Secondary, product cards |
| `--text-base` | 16px | Body |
| `--text-lg` | 18 → 20px | Lead paragraphs |
| `--text-xl` | 21 → 25px | Card headings |
| `--text-2xl` | 24 → 31px | Section headings |
| `--text-3xl` | 28 → 39px | Page headings |
| `--text-4xl` | 33 → 49px | Large headings |
| `--text-5xl` | 38 → 61px | Hero |

Display type: weight 700, tracking `-0.03em`, line-height 1.05, `text-wrap: balance`.
Body: line-height 1.55, `text-wrap: pretty`, max 68 characters.

---

## Space and shape

8px base grid. Section padding: none · sm (32/48) · md (56/80) · lg (80/112) ·
xl (112/160) — mobile/desktop.

Container widths: narrow 68ch · contained 1280px · wide 1600px · full bleed.

**Corners are square by default** (`--radius-button: 0`, `--radius-card: 0`). It is the
single strongest signal separating this system from the soft-neutral direction the
category defaults to. Editors can switch to soft (4px), rounded (10px), or pill.

**No drop shadows anywhere.** Depth comes from ground colour changes and hairline
rules. Shadows on a warm off-white ground read as muddy.

---

## Components

### Buttons

Four appearances — primary (Signal), secondary (Ink), outline (current colour),
link (underline). Three sizes — sm 40px, md 44px, lg 52px.

**44px minimum height on all but the small variant**, which is the WCAG 2.2 target-size
minimum (2.5.8). Uppercase, 0.04em tracking, 13px. Active state translates 1px rather
than changing colour, which reads as physical.

### Forms

48px minimum input height. **16px minimum font size** — the iOS zoom threshold. Labels
are always real `<label>` elements; placeholders are never used as labels because they
disappear the moment someone types. Errors are tied via `aria-describedby` +
`aria-invalid`, announced through `role="alert"`, and focus moves to the first invalid
field on failure.

### Product card

4:5 image, CSS-only hover swap to the second image (lazy — on a 24-item grid, eagerly
loading two each would double page weight for an interaction most visitors never make).
Badge top-left. **The entire card is one link**: separate links on image, title, and
each swatch would produce five tab stops per product and forty on a listing page.
Swatches are therefore presentational, with names in `sr-only` text.

### Focus

`3px solid Signal`, `2px` offset, everywhere, never removed. Dark sections switch to a
white ring via `.on-dark`, because Signal on Ink is not a 3:1 boundary.

### Motion

150–250ms, `ease`. Hover scale on imagery is 1.03–1.05. Everything collapses to
0.001ms under `prefers-reduced-motion: reduce` — including the announcement rotator,
which stops entirely rather than merely slowing, and the video hero, which renders its
poster instead.

---

## Photography direction

Every placeholder image generated by the seed **carries the brief for the shot it
stands in for**, printed on the image itself. That makes the placeholder an
instruction for whoever commissions the real photography, and makes it obvious at a
glance that the site is not carrying final assets.

| Type | Direction |
|---|---|
| **Studio product** | Seamless mid-grey or Chalk. One hard key from 45°, single fill. Consistent camera height across the whole range so a grid reads evenly. |
| **Lifestyle** | Real environments — municipal gyms, wet pavements, church-hall studios. Never a glass-walled penthouse gym. Available light wherever possible. |
| **Gym** | Mid-lift, mid-effort. Load visible. Chalk, sweat, and strain are features. Shot at hip height, not from above. |
| **Running** | Dawn, dusk, weather. Motion blur at the frame edges, subject sharp. Often shot from behind or below. |
| **Yoga / studio** | Wide, calm, generous negative space. Morning window light. Whole-body framing. |
| **Outdoor** | Landscape-dominant, figure small in frame. Poor weather is preferred to good. |
| **Detail** | Macro on construction — seams, bar-tacks, waistband bonding, zip pulls. Raking light to pick out texture. |
| **Fabric** | Backlit to show knit structure and opacity. Under tension where opacity is the claim. |

### Inclusive representation — as a production spec, not a sentiment

- Every campaign shoots **a minimum of four body types across the range, in the same
  garment, in the same lighting, in the same pose.** Not one plus-size model in the
  final frame.
- Height, size worn, and body measurements are published in the fit note for every
  model shown.
- Range of ages, skin tones, visible disability, and hair textures across a campaign,
  not concentrated into one "diversity" image.
- **No retouching that alters body shape.** Colour and blemish correction only.

### Mobile cropping

Every hero needs a portrait crop, or a focal point set in the media library. The
`Media` component honours the focal point as `object-position`, so a landscape hero
cropped to 4:5 keeps its subject in frame rather than centring blindly. Text always
sits in the lower third with the gradient scrim behind it.

---

## Icons

Sixteen hand-drawn glyphs on a 24×24 grid, 1.6 stroke, round caps and joins. Inlined
as SVG rather than pulled from a package — the site needs about fifteen icons and
shipping an icon library for that is 40kB of JavaScript for something that should be
markup.

`stretch · breathable · sweat · squatproof · seamless · pockets · weather ·
reflective · compression · recycled · inclusive · durable · delivery · returns ·
community · care · fit`

All are `aria-hidden` — they always sit beside a text label. Where an icon is the only
content, the accessible name lives on the control.

---

## Wireframe plan

**Home** — announcement · header · hero (80vh, text lower-left) · benefit row (Ink) ·
4-up collection grid · 8-up best sellers · 6-up activity tiles (Chalk) · full-bleed
campaign · brand story (2-col) · materials (Moss) · testimonials · UGC 6-up ·
journal 3-up (Chalk) · newsletter (Ink) · closing CTA · footer

**Collection** — banner (38vh) · intro copy · [sidebar filters 228px | 4-up grid] ·
pagination · extra sections
*Mobile:* filter opens as a full-screen sheet with a sticky "Show N products" footer —
applying one filter per tap on a small screen otherwise means reloading the list five
times to build one query.

**Product** — breadcrumbs · [gallery | sticky buy column] · delivery/returns strip ·
[description + features | fabric/fit/care/materials sidebar] · size guide · questions ·
reviews · cross-sell · related
*Mobile:* swipeable gallery with dot indicator, buy box below, sticky bar appears once
the real CTA scrolls out of view.

**Journal post** — 72ch header · full-width image · 68ch body · shoppable strip ·
related posts

---

## Breakpoints

| Width | Layout |
|---|---|
| 320–413px | 2-up products, single-column content, drawer nav |
| 414–767px | As above, larger type |
| 768–1023px | 3-up products, 2-col content, drawer nav |
| 1024–1279px | 3-up + filter sidebar, desktop nav, mega menus |
| 1280–1439px | 4-up products |
| 1440px+ | 4-up, 1600px max container |

Tested at 320 / 375 / 390 / 414 / 768 / 1024 / 1280 / 1440 / 1920.
`overflow-x: clip` on `body` prevents any single overflowing child taking the page with
it; every wide element (tables, carousels, code) scrolls inside its own container.
