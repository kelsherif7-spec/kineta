import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'
import config from '../payload.config'

/**
 * Removes media files on disk that no media document references.
 *
 *   npx tsx src/seed/prune-orphan-media.ts           # report only (default)
 *   npx tsx src/seed/prune-orphan-media.ts --delete  # actually remove
 *
 * ## Why these accumulate
 * Replacing the file on an existing media document — which `apply-photos.ts`
 * does, so that product galleries and page heroes keep working — makes Payload
 * write a new set of files and update the document to point at them. It does
 * **not** delete the previous original or its seven derivatives. Re-run the
 * photo script a few times and the directory grows by ~900 files each time
 * while the document count stays flat.
 *
 * That is only wasted disk locally, but it inflates every deploy, every backup,
 * and every object-storage bill once media moves to S3.
 *
 * ## Safety
 * Deletion is opt-in. The referenced set is built from the original filename
 * plus every generated size on every document, so a file is only removed when
 * nothing in the database points at it. Take a backup first — `npm run backup`.
 */

const shouldDelete = process.argv.includes('--delete')
const MEDIA_DIR = path.resolve(process.cwd(), 'public', 'media')

const log = (m: string) => process.stdout.write(`  ${m}\n`)
const mb = (bytes: number) => `${(bytes / 1_048_576).toFixed(1)} MB`

const run = async () => {
  process.stdout.write(`\nKINETA — prune orphaned media\n${'─'.repeat(50)}\n`)
  if (!shouldDelete) log('REPORT ONLY — pass --delete to remove\n')

  if (!fs.existsSync(MEDIA_DIR)) {
    log('No local media directory — files are presumably in object storage.')
    process.exit(0)
  }

  const payload = await getPayload({ config })
  const all = await payload.find({
    collection: 'media',
    limit: 2000,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })

  // Every filename any document points at: the original plus each size.
  const referenced = new Set<string>()
  for (const doc of all.docs) {
    if (doc.filename) referenced.add(doc.filename)
    for (const size of Object.values(doc.sizes ?? {})) {
      const filename = (size as { filename?: string | null })?.filename
      if (filename) referenced.add(filename)
    }
  }

  const onDisk = fs.readdirSync(MEDIA_DIR)
  const orphans = onDisk.filter((f) => !referenced.has(f))

  let orphanBytes = 0
  for (const f of orphans) {
    try {
      orphanBytes += fs.statSync(path.join(MEDIA_DIR, f)).size
    } catch {
      /* vanished between readdir and stat — ignore */
    }
  }

  log(`Media documents      ${all.docs.length}`)
  log(`Referenced files     ${referenced.size}`)
  log(`Files on disk        ${onDisk.length}`)
  log(`Orphaned             ${orphans.length}  (${mb(orphanBytes)})`)

  if (orphans.length === 0) {
    process.stdout.write(`${'─'.repeat(50)}\n  Nothing to do.\n\n`)
    process.exit(0)
  }

  if (!shouldDelete) {
    process.stdout.write(`${'─'.repeat(50)}\n`)
    log('Examples:')
    orphans.slice(0, 5).forEach((f) => log(`  ${f}`))
    process.stdout.write(
      `\n  Run \`npm run backup\` first, then re-run with --delete.\n\n`,
    )
    process.exit(0)
  }

  let removed = 0
  let failed = 0
  for (const f of orphans) {
    try {
      fs.unlinkSync(path.join(MEDIA_DIR, f))
      removed += 1
    } catch {
      failed += 1
    }
  }

  process.stdout.write(`${'─'.repeat(50)}\n`)
  log(`Removed ${removed} files (${mb(orphanBytes)})${failed ? `, ${failed} failed` : ''}`)
  process.stdout.write('\n')
  process.exit(0)
}

run().catch((error) => {
  process.stderr.write(`\n${error instanceof Error ? error.stack : String(error)}\n\n`)
  process.exit(1)
})
