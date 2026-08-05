# Maintenance & Backups

## Backups

### Taking one

```bash
npm run backup
```

Writes `backups/<timestamp>/` containing the database (a file copy for SQLite including
its WAL sidecars, or `pg_dump` output for Postgres), the media directory, and a
manifest.

### The two things that make it a real backup

1. **Get it off this machine.** A copy on the same disk as the original is not a
   backup — it survives an accidental delete and nothing else. Sync `backups/` to S3,
   R2, Backblaze, or anywhere with a different failure domain.

2. **Test a restore.** Quarterly, restore into a scratch environment and actually load
   the site. An untested backup is a belief.

### Automating

```cron
0 3 * * * cd /srv/kineta && npm run backup && rclone sync backups/ remote:kineta-backups/
```

**Retention:** daily for 7 days, weekly for 4 weeks, monthly for 12 months. That covers
"I broke it this morning" and "we need what the pricing looked like in March".

### Restoring

**SQLite**
```bash
npm run backup                                  # snapshot the broken state first
cp backups/<timestamp>/kineta.db ./kineta.db
cp backups/<timestamp>/kineta.db-wal ./ 2>/dev/null
rm -rf public/media && cp -r backups/<timestamp>/media public/media
npm run build && npm run start
```

**Postgres**
```bash
psql "$DATABASE_URI" -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
psql "$DATABASE_URI" -f backups/<timestamp>/kineta.sql
```

Then restore media from object storage versioning or your synced copy.

**Always snapshot the broken state before restoring.** You may need it to work out what
went wrong.

### Restoring one document instead

Most "restore the backup" requests are actually "undo that change". Use **⋯ →
Versions** on the document — compare and restore. Far less disruptive.

---

## Routine

### Weekly

- Review new form submissions; delete anything past your retention period
- Approve or reject pending product reviews
- Check the **Today** dashboard for out-of-stock products
- Confirm backups ran

### Monthly

```bash
npm audit
npm outdated
npm update                    # patch and minor
npm run build && npx tsc --noEmit
```

- Review the activity log for anything unexpected
- Review tracking scripts: is each one still needed? Any past its end date?
- Check Search Console for coverage errors and new 404s
- Add redirects for any 404s worth catching
- Review Core Web Vitals field data

### Quarterly

- **Test a restore**
- Review team accounts — remove leavers, check role assignments
- Rotate `PAYLOAD_SECRET` if anyone with access has left
- Re-run Lighthouse on production
- Review the media library for unused files
- Re-check every material and sustainability claim against current supplier
  documentation
- Review policy pages with legal counsel

### Annually

- Major dependency upgrades (below)
- Full accessibility audit
- Penetration test
- Review data retention against your privacy policy

---

## Upgrading

### Payload

Payload publishes all packages in lockstep — **upgrade them together or not at all**.

```bash
npm i payload@latest @payloadcms/next@latest @payloadcms/db-sqlite@latest \
      @payloadcms/richtext-lexical@latest @payloadcms/ui@latest

npm run generate:types
npm run generate:importmap
npm run build
```

Read the release notes first. Check the peer range on `@payloadcms/next` before
touching Next — that constraint is what pins your Next version, and mismatching them is
the most common upgrade failure here.

Then verify: admin loads, a product saves, the page builder reorders, live preview
renders.

### Next.js

```bash
npm i next@latest react@latest react-dom@latest
```

Check `@payloadcms/next`'s peer range first. For a major, run the codemods:

```bash
npx @next/codemod@latest upgrade
```

### Tailwind

Class names are stable across minors. For a major, read the upgrade guide and check
`globals.css` — the `@theme` block and `@layer components` are where breakage shows up.

### After any upgrade

```bash
npx tsc --noEmit
npm run build
npm run start
```

Then walk `docs/TESTING.md` § Manual test plan — at minimum: navigation, filtering,
product page, forms, and a CMS publish.

---

## Database migrations

In development, `push: true` syncs the schema on boot. **In production it must be
`false`**, and changes go through migrations:

```bash
npm run payload migrate:create describe-the-change
# review the generated SQL — never merge one unread
npm run payload migrate
```

Run migrations in the deploy step, before the new code starts serving.

**Renaming a block slug or a collection slug renames its tables.** Existing content in
those tables is orphaned. If you must, write a migration that moves the data.

---

## Monitoring

Not configured. Recommended at minimum:

| Need | Option |
|---|---|
| Uptime | UptimeRobot / Better Stack — check `/` and `/admin` |
| Errors | Sentry |
| Real user performance | Vercel Analytics / Cloudflare Web Analytics |
| Logs | Whatever your platform provides; keep 30 days |

Alert on: site down, 5xx rate, build failure, backup failure.

---

## Common tasks

**A product needs to come off the site now.** Set Availability → Archived, or
unpublish. Do not delete — deleting breaks every shared link.

**A price is wrong on the live site.** Fix the variant prices, save, publish. Live
within the ISR window (15 minutes for products), or immediately with on-demand
revalidation.

**Someone has left the company.** Untick **Account active** (keeps their name on their
work). Rotate `PAYLOAD_SECRET` if they were a Super Administrator.

**The site is slow.** Check third-party scripts first — that is the cause four times out
of five. Marketing → Tracking & scripts, disable each in turn and re-measure.

**A URL 404s that used to work.** Administration → Redirects → add a 301.

**We need to take the site down.** Site settings → **Maintenance mode**. Signed-in staff
still see the site.
