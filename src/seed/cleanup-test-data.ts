/**
 * Removes form submissions created while testing the endpoint.
 * Kept in the repo because "clear the test data" is a recurring need on any
 * environment that has had its forms exercised.
 *
 *   npx tsx src/seed/cleanup-test-data.ts
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'

const run = async () => {
  const payload = await getPayload({ config })

  const removed = await payload.delete({
    collection: 'form-submissions',
    where: {},
    overrideAccess: true,
  })

  await payload.update({
    collection: 'forms',
    where: {},
    data: { submissionCount: 0 },
    overrideAccess: true,
  })

  process.stdout.write(`\n  Removed ${removed.docs.length} form submissions.\n`)
  process.stdout.write('  Reset submission counters.\n\n')
  process.exit(0)
}

run().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`)
  process.exit(1)
})
