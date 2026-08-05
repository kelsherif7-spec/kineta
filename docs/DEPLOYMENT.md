# Deployment

## Local development

```bash
cp .env.example .env
```

Fill in:

```bash
# 32+ random bytes
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

```
PAYLOAD_SECRET=<that value>
DATABASE_URI=file:./kineta.db
NEXT_PUBLIC_SERVER_URL=http://localhost:3000
SEED_ADMIN_EMAIL=you@example.com
SEED_ADMIN_PASSWORD=<something strong>
```

Then:

```bash
npm install
npm run seed
npm run dev
```

Storefront `http://localhost:3000` · CMS `http://localhost:3000/admin`

`npm run seed -- --fresh` wipes and reseeds. Without `--fresh` the seed is idempotent —
it skips anything whose slug already exists, so it is safe to re-run after adding new
seed data.

---

## Before any production deploy

### 1. Move to Postgres

SQLite is a development convenience. Swap the adapter:

```bash
npm install @payloadcms/db-postgres
```

```ts
// src/payload.config.ts
import { postgresAdapter } from '@payloadcms/db-postgres'

db: postgresAdapter({
  pool: { connectionString: process.env.DATABASE_URI },
}),
```

```
DATABASE_URI=postgres://user:password@host:5432/kineta
```

Neon, Supabase, and Railway all have usable free tiers.

### 2. Move media to object storage — **do this first, not last**

Uploads currently write to `public/media`. On Vercel, Fly, Railway, or any container
platform, **that directory does not survive a redeploy**. Every image will vanish on
your next push.

```bash
npm install @payloadcms/storage-s3
```

```ts
// src/payload.config.ts
import { s3Storage } from '@payloadcms/storage-s3'

plugins: [
  s3Storage({
    collections: { media: true },
    bucket: process.env.S3_BUCKET!,
    config: {
      endpoint: process.env.S3_ENDPOINT,      // R2: https://<id>.r2.cloudflarestorage.com
      region: process.env.S3_REGION ?? 'auto',
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID!,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
      },
    },
  }),
],
```

Cloudflare R2 is the cost-effective choice — no egress fees, which matters a lot for an
image-heavy storefront.

### 3. Turn off schema push, turn on migrations

```ts
db: postgresAdapter({
  pool: { connectionString: process.env.DATABASE_URI },
  push: false,               // ← never true in production
}),
```

```bash
npm run payload migrate:create initial
npm run payload migrate           # run in the deploy step
```

`push: true` alters the live schema on boot with no review and no rollback. It is
excellent in development and unacceptable in production.

### 4. Set every environment variable

| Variable | Required | Notes |
|---|---|---|
| `PAYLOAD_SECRET` | ✅ | **Different from development.** Rotating invalidates all sessions. |
| `DATABASE_URI` | ✅ | |
| `NEXT_PUBLIC_SERVER_URL` | ✅ | Real https origin. Drives canonicals, sitemap, CORS, CSRF. |
| `S3_*` | ✅ in practice | |
| `SMTP_*`, `EMAIL_FROM_*` | Strongly | Without them, password resets and form notifications only log to console |
| `TURNSTILE_*` | Optional | Upgrades forms from honeypot to CAPTCHA |
| `REVALIDATION_SECRET` | Optional | For the on-demand revalidation webhook |
| `SEED_ADMIN_*` | ❌ | **Do not set in production** |

### 5. Configure email

```bash
npm install @payloadcms/email-nodemailer nodemailer
```

```ts
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'

email: nodemailerAdapter({
  defaultFromAddress: process.env.EMAIL_FROM_ADDRESS!,
  defaultFromName: process.env.EMAIL_FROM_NAME!,
  transportOptions: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  },
}),
```

Resend and Postmark both have free tiers that cover launch volume.

---

## Deploying

### Vercel

```bash
npm i -g vercel
vercel
```

Set every environment variable in the project settings. Build command `npm run build`,
output `.next`.

**Caveats.** Serverless functions have execution limits — a large seed will time out,
so seed from your machine against the production database instead. Sharp needs the
Node runtime, which is the default here. Local file storage does not work at all; S3/R2
is mandatory.

### Docker / Fly.io / Railway

```dockerfile
FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat vips-dev

FROM base AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
RUN addgroup -g 1001 -S nodejs && adduser -S nextjs -u 1001
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
USER nextjs
EXPOSE 3000
CMD ["npm", "start"]
```

A persistent volume mounted at `/app/public/media` is an alternative to object storage
on Fly, but object storage is still the better answer.

---

## First production deploy — order of operations

1. Provision the database and the bucket
2. Set every environment variable
3. Deploy
4. **Seed once, from your machine, pointed at the production database:**
   ```bash
   DATABASE_URI=<production> NEXT_PUBLIC_SERVER_URL=<production> npm run seed
   ```
5. Sign in at `/admin` and **change the seeded password immediately**
6. Configuration → SEO defaults → confirm **Allow search engines to index this site**
7. Submit `sitemap.xml` to Google Search Console
8. Work through `docs/PRE-LAUNCH-CHECKLIST.md`

---

## Staging

Set **Allow search engines to index this site → off** in SEO defaults. That single
switch adds a site-wide `noindex`, empties the sitemap, and disallows everything in
`robots.txt`.

Use a separate database and bucket. Never point staging at production data — it
contains personal data from form submissions.

---

## On-demand revalidation (recommended)

Without it, editor changes appear within the ISR window (15–60 minutes). With it, they
appear immediately.

Add a route that verifies `REVALIDATION_SECRET` and calls `revalidatePath()`, then call
it from an `afterChange` hook on `pages`, `products`, `collections`, and `posts`.

---

## Health checks

| Check | Expect |
|---|---|
| `GET /` | 200 |
| `GET /admin` | 200 |
| `GET /api/collections/products?limit=1` | 200 JSON |
| `GET /sitemap.xml` | 200 XML |
| `GET /robots.txt` | 200 |
| `GET /some-nonsense` | 404 |

---

## Rollback

```bash
vercel rollback              # or your platform's equivalent
```

**Database changes do not roll back with the code.** If a deploy included a migration,
restore the database from backup as well — see `docs/MAINTENANCE.md`.

---

## Troubleshooting

**"Exceeded max identifier length."** A collection slug or block slug is too long once
Payload composes the full field path. See the note in `src/blocks/index.ts` — the
budget for a block slug is about nine characters after snake-casing.

**Images 404 after a deploy.** Local file storage on an ephemeral host. Configure S3/R2.

**Admin loads but is unstyled.** `npm run generate:importmap`.

**Types are out of date after a schema change.** `npm run generate:types`.

**Build fails on `sharp`.** The platform needs `vips`. Use `node:22-alpine` with
`vips-dev`, or the platform's Node runtime rather than an edge runtime.
