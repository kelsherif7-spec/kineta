# Deploying to Netlify

Everything in the repository is ready. What remains needs your Netlify account,
so the commands below are for you to run.

---

## What I could not do, and why

**I cannot sign in to Netlify as you.** Entering credentials on your behalf is
something I won't do — it means handling your password, and an automated login
is exactly the pattern a compromised session would use. Use the CLI or the web
UI yourself.

**I cannot revoke your other Netlify sessions.** That is an account security
setting only you can reach. The local CLI on this machine was checked and is
**not logged in to anything**, so there was no session here to clear.

To end sessions elsewhere:

1. Sign in at [app.netlify.com](https://app.netlify.com) as `kelsherif7@gmail.com`
2. **User settings → Applications** — revoke any OAuth apps or personal access
   tokens you do not recognise
3. **User settings → Password & authentication** — changing the password signs
   out every other session
4. Enable two-factor authentication while you are there

---

## Before you start: two things that will otherwise break the site

Netlify rebuilds the filesystem on every deploy. Two parts of this app currently
rely on local disk and **must** move first, or the site will build successfully
and then fail the moment anyone uses it.

| | Problem | Fix |
|---|---|---|
| **Database** | SQLite is a file. It is wiped on every deploy — every product, page, and order gone. | Postgres |
| **Media** | `public/media` is rebuilt on every deploy. All 112 images vanish. | S3 or Cloudflare R2 |

Both are already wired up. The adapter is chosen from your environment
variables — set `DATABASE_URI` to a `postgres://` string and `S3_BUCKET` to a
bucket, and the code switches with no edit.

---

## 1. Create a Postgres database

[Neon](https://neon.tech) has a free tier that is fine to start. Supabase and
Railway work equally well.

Copy the connection string — it looks like:

```
postgres://user:password@ep-xxx.eu-west-2.aws.neon.tech/kineta?sslmode=require
```

## 2. Create a bucket

[Cloudflare R2](https://developers.cloudflare.com/r2/) is the sensible choice for
an image-heavy storefront — it charges **no egress fees**, which is most of the
cost of serving product photography. Create a bucket and an API token with
read/write.

You need: bucket name, account ID, access key ID, secret access key.

## 3. Generate migrations

`push: true` (which syncs the schema on boot) is disabled for Postgres on
purpose — it alters a live schema with no review and no rollback. Generate a
migration against your Postgres URL:

```bash
DATABASE_URI="postgres://…" npm run migrate:create initial
```

Read the generated SQL in `src/migrations/` before committing it. Never merge a
migration you have not read.

## 4. Push to GitHub

Netlify deploys from a repository.

```bash
git init
git add .
git commit -m "KINETA storefront and CMS"
git branch -M main
git remote add origin https://github.com/<you>/kineta.git
git push -u origin main
```

`.gitignore` already excludes `.env`, `*.db`, `public/media`, and `backups/`.
**Check `git status` before your first commit** and confirm no `.env` is staged.

## 5. Connect the site

```bash
npx netlify login          # opens a browser — sign in as kelsherif7@gmail.com
npx netlify init           # links this folder to a new or existing site
```

Build settings are read from `netlify.toml`, so accept the defaults:

- Build command `npm run build:netlify`
- Publish directory `.next`

## 6. Set environment variables

**Site configuration → Environment variables.** These are the ones that matter:

| Variable | Value |
|---|---|
| `PAYLOAD_SECRET` | A **new** 32-byte secret — not your local one |
| `DATABASE_URI` | Your Postgres connection string |
| `NEXT_PUBLIC_SERVER_URL` | `https://your-site.netlify.app` (or your domain) |
| `S3_BUCKET` | Bucket name |
| `S3_ENDPOINT` | R2: `https://<account-id>.r2.cloudflarestorage.com` |
| `S3_REGION` | `auto` for R2 |
| `S3_ACCESS_KEY_ID` | |
| `S3_SECRET_ACCESS_KEY` | |
| `EMAIL_FROM_ADDRESS` · `SMTP_*` | Otherwise password resets only log to console |

Generate the secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Do not set `SEED_ADMIN_PASSWORD` in Netlify.** Seed from your own machine.

> `NEXT_PUBLIC_SERVER_URL` drives canonical URLs, the sitemap, CORS, and CSRF.
> If it does not exactly match the live origin, admin logins fail with a CSRF
> error and every canonical tag points at the wrong place.

## 7. Deploy

```bash
npx netlify deploy --build --prod
```

Or just push to `main` if you connected the repository.

## 8. Seed the production database — once

Run this from your machine, pointed at production:

```bash
DATABASE_URI="postgres://…" \
NEXT_PUBLIC_SERVER_URL="https://your-site.netlify.app" \
S3_BUCKET="…" S3_ENDPOINT="…" S3_ACCESS_KEY_ID="…" S3_SECRET_ACCESS_KEY="…" \
SEED_ADMIN_EMAIL="kelsherif7@gmail.com" \
SEED_ADMIN_PASSWORD="<a strong password>" \
npm run seed

# then the photography (uploads straight to your bucket)
DATABASE_URI="postgres://…" S3_BUCKET="…" … npm run photos
```

Seeding from Netlify itself will time out — functions have execution limits and
the seed generates and uploads 112 images.

## 9. Check it

- [ ] `https://your-site.netlify.app` loads
- [ ] `/admin` loads and you can sign in
- [ ] Product images appear — if not, the S3 variables are wrong
- [ ] Upload an image in the CMS, **redeploy**, confirm it is still there. This
      is the test that proves storage is configured; nothing else does.
- [ ] `/sitemap.xml` shows your real domain, not `localhost`
- [ ] Configuration → SEO defaults → **"Allow search engines to index this
      site"** is ON for production
- [ ] Change the seeded admin password

---

## Known constraints on Netlify

**Functions are stateless.** The in-memory form rate limiter
(`src/app/api/forms/submit/route.ts`) becomes per-invocation, so its effective
limit is much weaker than the 5-per-minute it enforces locally. If forms attract
spam, move it to Netlify Blobs, Upstash Redis, or enable Turnstile —
`TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` are already supported.

**Cold starts.** The admin panel is a large bundle; the first request after idle
will be slow. Normal for serverless.

**Function timeouts.** 10s on the free tier, 26s on Pro. Enough for page renders
and the API, not enough for seeding — hence step 8.

**Image optimisation.** `@netlify/plugin-nextjs` maps `next/image` onto
Netlify Image CDN. If images 404 after deploying, check that `remotePatterns` in
`next.config.mjs` includes your R2/S3 public hostname — uploads served from a
bucket are *remote* as far as Next is concerned, unlike the local-disk setup.

**Deploy previews share the production database** unless you give them their own
`DATABASE_URI`. `netlify.toml` already sends `X-Robots-Tag: noindex` on previews
and branch deploys so they cannot be indexed, but they can still *write* to
production data. Give previews a separate database before letting anyone else
use them.

---

## Before this is a real shop

Deployment is not launch. `docs/PRE-LAUNCH-CHECKLIST.md` covers the rest —
legal pages, model releases on the stock photography, verified material claims,
and the fact that **checkout does not exist yet**
(`docs/ECOMMERCE-ROADMAP.md`).
