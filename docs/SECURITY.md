# Security

> This describes what is implemented and what is not. It is not a certification, and
> no software makes an organisation compliant with anything. Commission a penetration
> test before handling real customer data or payments.

---

## Authentication

| Control | Implementation |
|---|---|
| Password hashing | Payload default — scrypt with a per-user salt |
| Session length | 8 hours, then re-authentication |
| Brute force | 5 failed attempts → 15-minute lockout (`maxLoginAttempts`, `lockTime`) |
| Cookies | `httpOnly`, `sameSite: Lax`, `secure` in production |
| Password reset | Single-use token, 1-hour expiry |
| API keys | Disabled — nothing needs one yet |
| 2FA | **Not implemented.** See below. |

### Enabling 2FA

The auth config is deliberately left as Payload's default strategy so a TOTP strategy
drops in without touching the collection. Add `@payloadcms/plugin-2fa` or a custom
strategy in `Users.auth.strategies`, store the secret in a Super-Admin-read-only field,
and require it for the `superAdmin` role first. **Do this before the CMS holds real
customer data.**

---

## Authorisation

Access control is a function per collection **and per field**. The field level is what
matters:

```ts
// Users can edit their own profile…
access: { update: selfOrSuperAdmin }

// …but not their own roles.
{
  name: 'roles',
  access: { create: superAdminFieldOnly, update: superAdminFieldOnly },
}
```

Without that field gate, any editor could grant themselves `superAdmin` by saving their
own profile — the collection-level rule permits the update. The same pattern protects:

| Field | Gate | Why |
|---|---|---|
| `users.roles` | Super Admin | Privilege escalation |
| `tracking-scripts.customCode` | Super Admin | Arbitrary JS in every visitor's browser |
| `blocks.customHtml.html` | Super Admin | Same |
| `products.costPrice` | Store Admin / Merchandiser | Commercially sensitive |
| `reviews.authorEmail` | Authenticated only | Never exposed publicly |
| `reviews.verifiedPurchase` | Store Admin / Merchandiser | Trust signal |
| `forms.integrations` | Super Admin to write | Webhook URLs are exfiltration paths |

A `beforeChange` hook additionally prevents the last Super Administrator removing their
own role and locking everyone out.

### Public read is a `Where`, not a boolean

```ts
export const publishedOrAuthenticated: Access = ({ req: { user } }) => {
  if (user) return true
  return { _status: { equals: 'published' } }
}
```

Returning a `Where` rather than `true`/`false` means the constraint composes with the
Local API, REST, and GraphQL identically — a draft stays invisible even on a direct ID
lookup.

---

## Input handling

| Surface | Control |
|---|---|
| Form submissions | Validated against the **stored form definition**, not the posted payload. Unknown keys are dropped. A required field cannot be skipped by editing the DOM. |
| Free text | Capped at 5,000 characters — a contact form is not bulk storage |
| Product filters | Every value matched against an allow-list before reaching the query. A crafted URL cannot express an arbitrary `Where`. |
| Colour filter | Cannot be allow-listed (editor-defined), so constrained by length and character class |
| Link URLs | `javascript:`, `data:`, `vbscript:` rejected at save **and** again at render |
| Canonical URLs | Parsed with `new URL()` |
| Custom JSON-LD | Parsed and rejected if invalid |
| Tracking IDs | Format-validated per vendor; a pasted `<script>` tag is caught and explained |
| Rich text | Rendered through our own component — no `dangerouslySetInnerHTML` anywhere in the rich-text path |
| Uploads | MIME allow-list. **SVG excluded** — it can carry `<script>`. EXIF stripped, which removes GPS coordinates from phone photos. 25MB cap. |

### The two places HTML is rendered verbatim

`blocks.customHtml.html` and `tracking-scripts.customCode`. Both are Super-Admin-only
at the field level, and both carry an inline warning in the admin panel at the point of
entry. There is no sanitiser that would leave either useful — a sanitiser that permitted
`<script>` would be theatre. **The role gate is the boundary.**

---

## Rate limiting and abuse

- **Auth:** 5 attempts / 15-minute lockout, per user.
- **Forms — two tiers, deliberately.** 20 requests per IP per minute (loose, stops
  someone hammering the endpoint) and **5 *stored* submissions** per IP per minute
  (tight, this is what stops spam). A single combined counter punishes the wrong
  person: someone who mistypes their email four times and fixes it on the fifth would
  be locked out, even though nothing was ever written. Validation failures create no
  record, so they only count against the loose limit.
- Plus a honeypot field and a 2.5-second minimum fill time. Both return a
  *success-shaped* response so a spammer cannot tune against the checks. Optional
  Cloudflare Turnstile via `TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY`.
- **Known limitation:** the form limiter is **in-memory and per-instance**. Behind more
  than one instance it must move to Redis or an edge rate limiter. Payload 3 has no
  top-level `rateLimit` config key; request-level throttling belongs at the edge.

---

## Transport and headers

Set in `next.config.mjs`:

```
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: SAMEORIGIN
Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
```

**Content-Security-Policy is deliberately not set.** The tracking-script manager injects
third-party tags at runtime, so a static CSP would either break every tag or be so
permissive it achieved nothing. To add one properly, generate it per-request from the
enabled script list — build the `script-src` from the vendor domains of enabled
presets. This is the most valuable remaining hardening step and should be done before
checkout exists.

CORS and CSRF are locked to `NEXT_PUBLIC_SERVER_URL`. Without the CSRF entry, a
malicious site could ride an authenticated admin's cookie.

---

## Secrets

Everything sensitive is an environment variable. `.env` is gitignored; `.env.example`
documents every key with no values.

**Nothing is hard-coded.** The seed refuses to run without `SEED_ADMIN_PASSWORD` rather
than inventing a default — an account that can change the live site should never have a
password anyone could guess from the source.

`PAYLOAD_SECRET` signs auth tokens. Rotating it invalidates every session, which is the
correct response to a suspected compromise.

---

## Audit log

`activity-log` records create, update, and delete on users, products, collections,
pages, posts, reviews, forms, and tracking scripts — capturing who, when, which fields
changed, any status transition, and the source IP.

It is **append-only**: `create` and `update` access are `() => false`, so the log is
written only by the hook (which uses `overrideAccess`). Nobody, including a Super
Administrator, can edit history; only deletion is possible, and only by a Super Admin.

Log writes are wrapped in try/catch and never fail the operation — an audit write must
not be the reason an editor loses their work. Failures go to the server log.

---

## Personal data

| Where | What | Notes |
|---|---|---|
| `form-submissions` | Whatever the form collects | The collection your retention schedule must name |
| `reviews` | Name, email | Email never exposed publicly |
| `users` | Staff name, email | |
| Consent | localStorage, not a cookie | Not needed server-side; keeps it out of every request header |

**Not implemented:** automated retention/deletion, data-export on request, or an
erasure workflow. Under UK/EU GDPR you need all three. Build them before collecting
real data, and have a lawyer define the retention periods.

---

## Dependencies

12 direct production dependencies. The smaller surface is a deliberate reason for
choosing this stack over a plugin ecosystem.

```bash
npm audit
npm outdated
npm update            # patch and minor
```

Patch monthly; review majors before applying. Payload and Next both move quickly —
read the release notes rather than upgrading blind.

---

## Backups

`npm run backup` snapshots the database and uploaded media with a timestamp. Automate
it. **Test a restore** — an untested backup is a belief, not a backup. See
`docs/MAINTENANCE.md`.

---

## What is NOT covered

- **No penetration test has been performed.**
- **No Content-Security-Policy** (see above)
- **No 2FA**
- **No GDPR data subject request tooling**
- **No PCI scope assessment** — none is needed until payments exist, and the strong
  recommendation is to use a hosted checkout so card data never touches this server
- **No WAF or DDoS protection** — put Cloudflare in front
- **No intrusion detection or log aggregation**
- The in-memory rate limiter does not survive horizontal scaling

## Before handling real customer data

- [ ] Penetration test by a qualified third party
- [ ] Content-Security-Policy generated from enabled scripts
- [ ] 2FA enforced for `superAdmin`, then all roles
- [ ] Data retention, export, and erasure workflows built
- [ ] Privacy policy drafted by a lawyer, matching what the system actually does
- [ ] Redis-backed rate limiting if running more than one instance
- [ ] Automated backups with a **tested** restore
- [ ] Cloudflare or equivalent in front of the origin
- [ ] Move `media` to S3/R2 with signed uploads
