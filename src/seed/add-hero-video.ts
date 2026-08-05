import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'

/**
 * Swaps the home page's still hero for a looping background video.
 *
 *   npx tsx src/seed/add-hero-video.ts
 *
 * Uses the `video` block, which was already built — it renders the poster image
 * on the server and only reveals the `<video>` under `motion-safe`, with
 * `preload="none"`. A visitor who has asked for reduced motion never downloads
 * the file at all.
 *
 * The poster is the existing home hero image, so the first paint is identical
 * to before and there is no layout shift when the video takes over.
 *
 * Idempotent: re-running replaces the same block rather than stacking another.
 */

/**
 * Pexels video 5310933 — a runner on a city street, 1920×1080, ~3.2MB.
 * Pexels Licence: free for commercial use, no attribution required.
 * As with the stills, this does NOT include a model release — see
 * docs/PRE-LAUNCH-CHECKLIST.md § 5.
 */
const VIDEO_ID = 5310933
const VIDEO_URL = `https://videos.pexels.com/video-files/${VIDEO_ID}/${VIDEO_ID}-hd_1920_1080_25fps.mp4`

const log = (m: string) => process.stdout.write(`  ${m}\n`)

const run = async () => {
  process.stdout.write(`\nKINETA — hero video\n${'─'.repeat(46)}\n`)
  const payload = await getPayload({ config })

  // --- Fetch the video ----------------------------------------------------
  log('Downloading…')
  const response = await fetch(VIDEO_URL, {
    headers: { 'User-Agent': 'KINETA-seed/1.0' },
    signal: AbortSignal.timeout(120_000),
  })
  if (!response.ok) throw new Error(`Download failed: HTTP ${response.status}`)

  const buffer = Buffer.from(await response.arrayBuffer())
  const megabytes = buffer.length / 1_048_576
  log(`${megabytes.toFixed(1)} MB`)

  // The block's own guidance says keep a hero video under 8MB — it is fetched
  // before anything below it can finish loading. Fail loudly rather than
  // quietly shipping a hero that tanks the LCP.
  if (megabytes > 8) {
    throw new Error(
      `${megabytes.toFixed(1)} MB exceeds the 8MB hero budget. Pick a shorter clip or a lower resolution.`,
    )
  }

  // --- Upload (replacing any previous run) --------------------------------
  const existingVideo = await payload.find({
    collection: 'media',
    where: { filename: { equals: 'home-hero-video.mp4' } },
    limit: 1,
    overrideAccess: true,
  })

  const videoData = {
    alt: 'A runner moving through a city street at pace.',
    title: 'Home hero — background video',
    credit:
      'Pexels — free to use under the Pexels Licence (https://www.pexels.com/license/). ' +
      `Copyright is cleared; a model release is NOT included. Video ID ${VIDEO_ID}.`,
    licence: 'stock' as const,
    tags: ['hero', 'video', 'running'],
  }

  const file = {
    data: buffer,
    mimetype: 'video/mp4',
    name: 'home-hero-video.mp4',
    size: buffer.length,
  }

  const video = existingVideo.docs[0]
    ? await payload.update({
        collection: 'media',
        id: existingVideo.docs[0].id,
        data: videoData,
        file,
        overrideAccess: true,
        context: { skipActivityLog: true },
      })
    : await payload.create({ collection: 'media', data: videoData, file, overrideAccess: true })

  log(`Uploaded as media #${video.id}`)

  // --- Find the poster ----------------------------------------------------
  // Reuse the existing hero still so the first paint is unchanged.
  const poster = await payload.find({
    collection: 'media',
    where: { filename: { like: 'home-hero' } },
    limit: 10,
    overrideAccess: true,
  })

  const posterDoc = poster.docs.find(
    (d) => d.mimeType?.startsWith('image/') && !d.filename?.includes('mobile'),
  )
  if (!posterDoc) throw new Error('Could not find the home hero image to use as a poster.')
  log(`Poster: ${posterDoc.filename}`)

  // --- Swap the block on the home page ------------------------------------
  const home = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  const page = home.docs[0]
  if (!page) throw new Error('No home page found. Run `npm run seed` first.')

  const layout = (page.layout ?? []) as Array<Record<string, unknown>>
  const first = layout[0]

  if (!first || (first.blockType !== 'hero' && first.blockType !== 'video')) {
    throw new Error(`Expected the first home section to be a hero, found "${first?.blockType}".`)
  }

  // Carry the existing headline and buttons across, so the editorial copy is
  // preserved and only the medium changes.
  const videoBlock = {
    blockType: 'video',
    heading: first.heading ?? 'Built for the way you actually move.',
    isPageTitle: true,
    subheading:
      first.subheading ??
      'Performance fabrics, an honest fit, and an XXS–4XL range where every size is drafted rather than scaled.',
    video: video.id,
    poster: posterDoc.id,
    height: 'large',
    overlay: 'gradient',
    links: first.links ?? [],
    appearance: { background: 'none', width: 'full', paddingTop: 'none', paddingBottom: 'none' },
    visibility: { hidden: false, devices: 'all' },
  }

  await payload.update({
    collection: 'pages',
    id: page.id,
    data: { layout: [videoBlock, ...layout.slice(1)] } as never,
    overrideAccess: true,
    context: { skipActivityLog: true },
  })

  log('Home hero → video block (headline and buttons preserved)')

  process.stdout.write(`${'─'.repeat(46)}\n`)
  process.stdout.write(
    '\n  The still remains the poster, so nothing regresses for visitors\n' +
      '  on slow connections or with reduced-motion enabled.\n\n',
  )
  process.exit(0)
}

run().catch((error) => {
  process.stderr.write(`\n${error instanceof Error ? error.message : String(error)}\n\n`)
  process.exit(1)
})
