# Accessibility

Target: **WCAG 2.2 Level AA**.

> No audit has been performed and no testing with assistive technology or with disabled
> users has taken place. This documents what was built and how it was reasoned about —
> not a conformance claim. See "Before publishing an accessibility statement" at the end.

---

## Decisions worth explaining

Most of the accessibility work here is unremarkable — labels, contrast, focus states.
These are the places where the accessible choice changed the design.

### The product card is one link, not five

A card with separate links on the image, the title, and each colour swatch produces five
tab stops per product — forty on a listing page. That makes the grid effectively
unusable by keyboard. The whole card is therefore a single link with a composed
`aria-label`, and swatches are presentational with names in `sr-only` text. Colour
choice happens on the product page, where it can be a proper radio group.

### Out-of-stock sizes are disabled and visible, not hidden

Hiding unavailable sizes makes a well-stocked product look sparse and gives no signal
about the range. Each disabled option announces *why*:
`aria-label="XXS — out of stock in this colour"`.

### Colour is never the only signal

Swatches always carry their name — in the buy box legend (`Colour: Ink`), in filter
chips, and in `sr-only` text on cards. WCAG 1.4.1, and also just better for anyone
shopping on a phone in daylight.

### The announcement rotator stops for reduced motion

WCAG 2.2.2 requires auto-updating content to be pausable. It pauses on hover *and* on
keyboard focus, and does not rotate at all under `prefers-reduced-motion`. All messages
are in the DOM with inactive ones `hidden`, so a screen reader is never interrupted by
content swapping under it.

### The countdown announces once a minute, not once a second

`aria-live` on a per-second counter is unusable. The digits are `aria-hidden`; a
visually hidden sentence carries the remaining time and only changes when the minute
does.

### Cookie banner buttons are identical elements

Accept, Reject, and Choose are the same element, the same size, the same visual weight.
Regulators in the UK, EU, and France have all ruled that making Reject harder to reach
than Accept invalidates consent. The CMS exposes this as a setting and the component
honours it, but the default is equal prominence.

### Form errors move focus

On failure, focus moves to the first invalid field. Without that, a keyboard or screen
reader user is told something went wrong and given no way to find it. The summary is
`role="alert"`; each field is tied to its message via `aria-describedby` +
`aria-invalid`.

### The sticky mobile buy bar is `aria-hidden` when off-screen

Otherwise a screen reader encounters two "Add to basket" controls. When shown, its
button scrolls *and moves focus* to the real CTA rather than acting as a second one.

### Video heroes render the poster under reduced motion

`prefers-reduced-motion` cannot be read on the server, so the `<video>` is rendered but
CSS-hidden with `preload="none"` — the file is never fetched for someone who has asked
for less motion. The poster image is a required field for this reason.

---

## Standard implementation

**Keyboard.** Everything operable. Skip-to-content link, visible at the top on focus.
Escape closes the mega menu and returns focus to its trigger; Escape closes the mobile
drawer and the cookie preferences panel. Tab is trapped inside the cookie panel while
open. Scrollable regions (carousels, filter rows) are focusable and labelled, so
keyboard users can reach content scrolled out of view.

**Focus.** `3px solid Signal`, `2px` offset, never removed. Dark sections switch to a
white ring — Signal on Ink is not a 3:1 boundary.

**Structure.** One `<h1>` per page — the hero block has an explicit "this is the page
title" toggle so an editor adding a second hero does not create a second H1. Section
headings can be set to H2 or H3 only, so an editor cannot skip a level. Landmarks:
`<header>`, `<nav aria-label>`, `<main id="main" tabIndex={-1}>`, `<footer>`.

**Forms.** Real `<label>` on every input. Placeholders never used as labels. Required
fields marked visually *and* with `sr-only` "(required)". Correct `autocomplete` tokens.
16px minimum font size — below that iOS Safari zooms on focus, which breaks the layout
and fails WCAG 1.4.4.

**Targets.** 44px minimum on interactive controls (WCAG 2.5.8).

**Images.** `alt` is a required field on upload, with guidance on writing it — describe
what it shows and why it matters. A single space marks a decorative image.

**Motion.** Everything collapses to 0.001ms under `prefers-reduced-motion: reduce`.

**Zoom.** No `maximum-scale` or `user-scalable=no`. Pinch-zoom works.

**Contrast.** Live ratio reporting in the admin as the palette is edited, flagging
anything below AA.

---

## Known gaps

| Gap | Impact | Fix |
|---|---|---|
| No screen-reader testing | Unknown | Test with NVDA, JAWS, VoiceOver |
| No testing with disabled users | Unknown — the one that matters most | Recruit participants |
| Mega menu opens on hover | Fine by keyboard and touch (click also works), but hover-open can be awkward for tremor | Consider click-only |
| Filter buttons use `role="checkbox"` on `<button>` | Works, but native checkboxes would be more robust | Refactor to inputs |
| No automated a11y tests in CI | Regressions possible | Add `axe-core` to a Playwright suite |
| Placeholder images have descriptive alt | Correct now, but real photography needs real alt text | Part of the launch checklist |

---

## Testing checklist

**Keyboard only** — unplug the mouse and complete: navigate the mega menu, filter a
collection, select a size, add to basket, submit the contact form, set cookie
preferences, open and close the mobile drawer.

**Screen reader** — VoiceOver (Safari/iOS), NVDA (Firefox/Windows), TalkBack (Android):
heading order, form labels and errors, the product gallery, filter state changes, the
cookie dialog.

**Zoom** — 200% and 400% at 320px width. No horizontal scroll, no clipped content.

**Automated** — Lighthouse, axe DevTools, WAVE. These catch perhaps 30% of issues;
they are a floor, not a pass.

---

## Before publishing an accessibility statement

The seeded statement at `/accessibility-statement` is **marked as placeholder and must
stay that way** until:

1. A third-party audit has been carried out
2. Testing with assistive technology on real devices is complete
3. Testing with disabled users has happened
4. Known limitations are listed **honestly and specifically**
5. A named contact and a response commitment are in place

A statement claiming conformance without an audit behind it is itself a problem — and
in several jurisdictions it is a legal exposure rather than a reputational one.
