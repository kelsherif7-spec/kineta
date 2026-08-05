import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'
import { poolForFilename, pickPhoto, photoUrl, PEXELS_CREDIT } from './photos'

/**
 * Replaces generated placeholder imagery with real stock photography.
 *
 *   npx tsx src/seed/apply-photos.ts
 *   npx tsx src/seed/apply-photos.ts --dry
 *
 * Works by **replacing the file on each existing media document** rather than
 * creating new ones. Every relationship — product galleries, page heroes,
 * collection tiles, navigation panels — is a reference to a media ID, so
 * swapping the file underneath leaves all of them intact. Creating new
 * documents would mean rewiring several hundred references.
 *
 * The original dimensions are reused, so each photograph is cropped to exactly
 * the aspect ratio that slot was designed for and Payload regenerates all seven
 * derivative sizes on save.
 *
 * Idempotent: re-running fetches the same photograph for the same slot.
 */

const dryRun = process.argv.includes('--dry')
const log = (message: string) => process.stdout.write(`  ${message}\n`)

/**
 * Key used to pick a photograph for a slot.
 *
 * The full filename minus its extension — deliberately NOT stripping trailing
 * digits. Payload appends a dedup suffix (`home-hero` → `home-hero-4`), but
 * plenty of slots are legitimately numbered (`person-1`, `ugc-3`,
 * `ascent-seamless-legging-2`). Stripping digits collapsed those into one key
 * and handed every UGC tile the same photograph.
 *
 * Payload's suffix is stable, so using the whole name keeps the pick
 * deterministic while giving each slot its own.
 */
const pickKey = (filename: string): string => filename.replace(/\.[a-z0-9]+$/i, '')

const download = async (url: string): Promise<Buffer> => {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'KINETA-seed/1.0' },
    signal: AbortSignal.timeout(30_000),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)

  const type = response.headers.get('content-type') ?? ''
  if (!type.startsWith('image/')) throw new Error(`Not an image (${type})`)

  return Buffer.from(await response.arrayBuffer())
}

const run = async () => {
  process.stdout.write(`\nKINETA — applying stock photography\n${'─'.repeat(52)}\n`)
  if (dryRun) log('DRY RUN — nothing will be written\n')

  const payload = await getPayload({ config })

  const all = await payload.find({
    collection: 'media',
    limit: 1000,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })

  let replaced = 0
  let skipped = 0
  let failed = 0

  for (const doc of all.docs) {
    const filename = doc.filename ?? ''
    const pool = poolForFilename(filename)

    if (!pool) {
      skipped += 1
      continue
    }

    const key = pickKey(filename)
    const photo = pickPhoto(pool, key)

    // Reuse the slot's original dimensions so the crop matches the design.
    const width = doc.width ?? 1200
    const height = doc.height ?? 1500

    if (dryRun) {
      log(`${key.padEnd(42)} ${pool.padEnd(15)} #${photo.id}  ${width}×${height}`)
      replaced += 1
      continue
    }

    try {
      const buffer = await download(photoUrl(photo.id, width, height))

      // Keep the original alt where it described the *subject*; for generated
      // placeholders the alt described the brief, so rewrite it to describe the
      // photograph that is actually there now.
      await payload.update({
        collection: 'media',
        id: doc.id,
        data: {
          alt: photo.description.charAt(0).toUpperCase() + photo.description.slice(1) + '.',
          credit: `${PEXELS_CREDIT} Photo ID ${photo.id}.`,
          licence: 'stock',
        },
        file: {
          data: buffer,
          mimetype: 'image/jpeg',
          // Reuse the existing filename so the old derivatives are overwritten
          // rather than orphaned on disk.
          name: filename,
          size: buffer.length,
        },
        overrideAccess: true,
        context: { skipActivityLog: true },
      })

      replaced += 1
      if (replaced % 10 === 0) log(`${replaced} replaced…`)
    } catch (error) {
      failed += 1
      log(`FAILED ${key}: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  process.stdout.write(`${'─'.repeat(52)}\n`)
  log(`Replaced ${replaced}   Skipped ${skipped}   Failed ${failed}`)

  if (!dryRun) {
    process.stdout.write(
      '\n  Photographs are from Pexels, free for commercial use.\n' +
        '  They do NOT include model releases — see docs/PRE-LAUNCH-CHECKLIST.md § 5\n' +
        '  before using them on a trading storefront.\n\n',
    )
  }

  process.exit(failed > 0 ? 1 : 0)
}

run().catch((error) => {
  process.stderr.write(`\n${error instanceof Error ? error.stack : String(error)}\n\n`)
  process.exit(1)
})
