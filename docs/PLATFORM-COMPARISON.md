# Phase 2 — Platform Recommendation

## The requirement that decides it

Most of the brief is satisfiable on any modern platform. Three requirements are not:

1. **"The website must not depend on a developer for routine content, product, image,
   SEO, or layout changes."** — rules out a hand-rolled CMS and any headless setup
   where layout lives in code.
2. **A flexible page builder with ~38 reusable, reorderable, schedulable blocks** —
   rules out most template-based platforms without heavy customisation.
3. **A secure, role-gated tracking-script manager with per-page targeting and consent
   categories** — this exists nowhere off the shelf and must be built either way.

Requirement 3 is the tiebreaker. Since custom CMS development is unavoidable, the
question becomes *which platform makes that development cheapest* — which favours a
framework where the CMS is code you control, not a plugin ecosystem you negotiate with.

---

## The three candidates

### A. Shopify (theme or headless)

| | |
|---|---|
| **What it is** | Hosted commerce platform. Either a Liquid theme, or headless with the Storefront API driving a Next.js front end. |
| **Best at** | Commerce. Checkout, payments, tax, fraud, PCI scope, inventory, and orders are solved, maintained, and audited by someone else. This is genuinely hard to replicate and easy to underestimate. |
| **Page builder** | Sections and blocks are real and good — merchandisers reorder homepage sections natively. Beyond that you are writing Liquid, or paying for Shogun/PageFly (~$40–100/mo). |
| **Tracking manager** | Custom Pixels are sandboxed and decent, but the *management UI* asked for here (role-gated, scheduled, per-page, consent-categorised) does not exist. You would build a Shopify app. |
| **Roles** | Fixed permission sets on Basic; granular roles need Shopify Plus. The seven roles in the brief do not map to Basic. |
| **Cost** | $39/mo Basic, $105/mo Grow, $399/mo Advanced. **Plus 2.9% + 30¢ per transaction** — and 0.5–2% extra if you do not use Shopify Payments. Headless needs separate hosting. Apps stack fast. |
| **Data ownership** | Your catalogue lives in Shopify's schema. Leaving is a migration project. |
| **Skill needed** | Low for a theme. High for headless. |

**Verdict.** The right answer *if and only if* real checkout is the near-term priority
and the page-builder/roles/tracking requirements can be relaxed. Its transaction fee is
a permanent tax that scales with success: at £500k revenue that is roughly £14,500/year
before the subscription.

---

### B. WordPress + WooCommerce

| | |
|---|---|
| **What it is** | Self-hosted PHP CMS with a commerce plugin. |
| **Best at** | Ubiquity. Every agency can staff it, every requirement has a plugin. |
| **Page builder** | Gutenberg blocks natively, or Elementor/Bricks. Genuinely flexible. |
| **Tracking manager** | Plugins exist. They are also the most common vector for compromise on the platform. |
| **Roles** | Extensible, but Woo's own roles are coarse; granular control means another plugin. |
| **Cost** | Hosting £20–80/mo for a commerce-capable box, plus paid plugins (£200–600/yr realistically), plus payment processing. |
| **Real cost** | **Maintenance.** A production WooCommerce site is a standing security commitment: core, theme, and every plugin needs patching, and plugin vulnerabilities are routine. Performance requires active work — caching layers, image optimisation, query tuning — to reach the Lighthouse targets in the brief. |
| **Skill needed** | Low to configure, moderate-to-high to keep secure and fast. |

**Verdict.** The most capable option per pound *on paper*, and the one most likely to
degrade. Choose it when there is a team who will own patching, or an agency retainer.
It is a poor fit for the brief's performance targets without ongoing tuning.

---

### C. Next.js + Payload CMS  ← **recommended, and what is built here**

| | |
|---|---|
| **What it is** | Payload 3 runs *inside* the Next.js app — one codebase, one deployment, one process. The CMS is a TypeScript config, not a separate service. |
| **Page builder** | A `blocks` field gives add / remove / reorder / duplicate / collapse for free. All 38 blocks in the brief are ~1,600 lines of declarative config. |
| **Tracking manager** | Buildable exactly as specified, because it is just another collection with field-level access control. This is the requirement that no platform gives you. |
| **Roles** | Arbitrary. Access control is a function per collection *and per field*, which is how `customCode` ends up Super-Admin-only while a Marketing Manager can still ship a pixel by pasting an ID. |
| **Licence** | MIT. No seat cost, no transaction fee, no platform cut, ever. |
| **Cost** | Hosting only. £0–20/mo at this scale. |
| **Data ownership** | Your Postgres/SQLite database. |
| **Performance** | Server components + ISR out of the box. The Lighthouse targets are the default, not a project. |
| **Skill needed** | **High to build, low to operate.** This is the honest trade-off. |
| **Weakness** | **No checkout.** Payments, tax, and orders must come from Stripe, Medusa, or Shopify's headless checkout. See `docs/ECOMMERCE-ROADMAP.md`. |

---

## Comparison summary

| | Shopify | WooCommerce | **Next.js + Payload** |
|---|---|---|---|
| Time to a working checkout | **Days** | Weeks | Weeks (integration) |
| Page-builder flexibility | Medium | High | **High** |
| Custom tracking manager | Build an app | Plugin (risk) | **Native** |
| Seven granular roles | Plus only | Plugin | **Native** |
| Field-level permissions | No | No | **Yes** |
| Lighthouse 90+ by default | Medium | No | **Yes** |
| Ongoing platform fees | $39–399/mo | $20–80/mo | **£0–20/mo** |
| Transaction fees | **2.9% + 30¢** | Processor only | Processor only |
| Security patching burden | None (hosted) | **High** | Low (few deps) |
| Data portability | Poor | Good | **Full** |
| Developer needed for content | No | No | **No** |
| Developer needed to build | Low | Low | **High** |

### The named recommendations the brief asks for

- **Best overall:** Next.js + Payload. It is the only option that satisfies the page
  builder, the seven roles, the field-level tracking-script gating, *and* the
  performance targets without fighting the platform.
- **Best low-cost:** Next.js + Payload — after the build. Zero licence, zero
  transaction fee, ~£15/mo hosting. WooCommerce is cheaper to *start* and more
  expensive to *keep*.
- **Best for ease of administration:** Shopify, narrowly — a merchandiser who already
  knows Shopify is productive on day one. Payload closes most of the gap with the
  task-oriented dashboard, plain-English field descriptions, and inline guidance built
  here, but Shopify's order and inventory tooling is more mature.
- **Best for long-term scalability:** Next.js + Payload. Scaling costs are hosting,
  not a percentage of revenue, and there is no ceiling that forces a re-platform.

---

## Estimated ongoing costs

| Item | Cost | Notes |
|---|---|---|
| Hosting (Vercel Hobby / Fly.io) | £0–20/mo | Free tier is genuinely adequate at launch |
| Database (Postgres — Neon/Supabase) | £0–20/mo | SQLite is free; move to Postgres before real traffic |
| Object storage (Cloudflare R2 / S3) | £1–5/mo | **Required** on ephemeral hosts — local disk does not survive deploys |
| Domain | £10–15/yr | |
| Email (Resend / Postmark) | £0–15/mo | Free tiers cover launch volume |
| **Subtotal before selling** | **~£5–60/mo** | |
| Payment processing | 1.5% + 20p (UK cards) | Stripe. Unavoidable on any platform. |
| Klaviyo / email marketing | £0–45/mo | Free to 250 contacts |
| Reviews platform | £0–30/mo | Only once there are real reviews |
| **Not needed** | Platform subscription, per-seat fees, page-builder plugin, transaction cut | |

**Note:** payment processing is the only fee that is genuinely unavoidable. Shopify's
2.9% + 30¢ sits *on top of* it.

---

## Limitations of the recommended approach — stated plainly

1. **Checkout is not implemented.** This is the significant one. The architecture,
   cart affordances, and product data model are all in place, but taking money requires
   integration work. See `docs/ECOMMERCE-ROADMAP.md` for the three routes.
2. **It needed a developer to build.** Roughly 12,000 lines. Shopify would have had a
   storefront up in a week — with different compromises.
3. **SQLite is a development default.** Fine for a single instance; move to Postgres
   before multiple instances or real concurrency. One line in `payload.config.ts`.
4. **Search is `LIKE`-based.** Adequate to a few thousand documents. Beyond that it
   wants Typesense or Meilisearch.
5. **The in-memory form rate limiter is per-instance.** Behind more than one instance
   it must move to Redis or an edge rate limiter.
6. **You own security patching** — a much smaller surface than WordPress (12 direct
   dependencies), but not zero.
