import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'
import { seed } from './index'
import { seedPagesAndGlobals } from './pages'

/**
 * Seed entry point — `npm run seed`.
 *
 * Pass `--fresh` to wipe existing content first. Without it the seed is
 * idempotent: it skips anything whose slug already exists, so it is safe to
 * re-run after adding new seed data.
 */
const run = async () => {
  const fresh = process.argv.includes('--fresh')

  process.stdout.write('\nKINETA — seeding\n')
  process.stdout.write(`${'─'.repeat(46)}\n`)

  if (fresh) {
    process.stdout.write('  Mode: FRESH — existing content will be deleted\n')
  }

  const payload = await getPayload({ config })
  const startedAt = Date.now()

  const context = await seed(payload, { fresh })
  await seedPagesAndGlobals(payload, context)

  const seconds = ((Date.now() - startedAt) / 1000).toFixed(1)

  process.stdout.write(`${'─'.repeat(46)}\n`)
  process.stdout.write(`  Done in ${seconds}s\n\n`)
  process.stdout.write('  Storefront   http://localhost:3000\n')
  process.stdout.write('  CMS          http://localhost:3000/admin\n')
  process.stdout.write(`  Sign in as   ${process.env.SEED_ADMIN_EMAIL ?? 'admin@kineta.example'}\n\n`)
  process.stdout.write('  Everything seeded is illustrative placeholder content.\n')
  process.stdout.write('  Work through docs/PRE-LAUNCH-CHECKLIST.md before trading.\n\n')

  process.exit(0)
}

run().catch((error) => {
  process.stderr.write(`\nSeed failed:\n${error instanceof Error ? error.stack : String(error)}\n\n`)
  process.exit(1)
})
