/**
 * Curated stock photography.
 *
 * ## Licence
 * All photographs are from **Pexels**, used under the Pexels Licence: free for
 * commercial and non-commercial use, no attribution required, no permission
 * needed. https://www.pexels.com/license/
 *
 * ## The caveat that matters
 * The Pexels Licence covers *copyright*. It does **not** grant model or property
 * releases. Using a photograph of an identifiable person to advertise a product
 * is commercial use of their likeness, and in most jurisdictions that needs a
 * signed release from the person — which Pexels does not provide and cannot
 * promise.
 *
 * For a demonstration site this is fine. For a trading storefront it is not:
 * commission your own photography, or license images from a stock agency that
 * supplies model releases (Getty, Adobe Stock, Stocksy). See
 * docs/PRE-LAUNCH-CHECKLIST.md § 5.
 *
 * Every image applied by this script is tagged `licence: 'stock'` in the media
 * library with its source recorded, so the position is auditable later.
 */

export type Photo = {
  /** Pexels photo ID. */
  id: number
  /** Used to build real alt text — not decoration. */
  description: string
}

/**
 * Pools, grouped by what the photograph shows. The resolver below assigns a
 * pool per media slot, then picks deterministically so re-running produces the
 * same site.
 */
export const POOLS = {
  runningWomen: [
    { id: 8567597, description: 'a runner in a sports bra and shorts mid-stride outdoors' },
    { id: 7242885, description: 'a runner with curly hair running outdoors in morning light' },
    { id: 4348640, description: 'a runner in a light top and leggings on an open road' },
    { id: 7242918, description: 'a runner in sportswear on a city street during a morning run' },
    { id: 8769381, description: 'a runner in sportswear on a pavement, shot from behind' },
    { id: 5920514, description: 'a runner in activewear on a forest path' },
    { id: 3764533, description: 'a runner with earphones on a paved street' },
    { id: 18991178, description: 'a runner moving through a city street scene' },
    { id: 17381750, description: 'a runner on an athletics track, black and white' },
    { id: 34663456, description: 'a runner pausing during an outdoor session' },
    { id: 7242893, description: 'a runner jogging through a park' },
    { id: 10615645, description: 'a runner on a tree-lined path' },
  ],
  trainingWomen: [
    { id: 13219986, description: 'an athlete lifting a barbell in a low-lit gym' },
    { id: 4944006, description: 'an athlete setting up over a loaded barbell' },
    { id: 4944004, description: 'an athlete in green activewear standing over a barbell' },
    { id: 7697821, description: 'an athlete in a crop top lifting a dumbbell' },
    { id: 12890808, description: 'an athlete with curly hair lifting weights indoors' },
    { id: 4234912, description: 'an athlete mid-lift with a barbell' },
    { id: 3931370, description: 'an athlete training with a dumbbell in a fitness studio' },
    { id: 5132092, description: 'an athlete performing curls with dumbbells' },
    { id: 38576476, description: 'an athlete lifting dumbbells, shot from behind' },
    { id: 32317373, description: 'an athlete during a strength session' },
    { id: 140955, description: 'an athlete resting on a barbell in front of a mirror' },
    { id: 9958673, description: 'a mixed group training with weights in a gym' },
  ],
  trainingMen: [
    { id: 6551441, description: 'an athlete working on a rowing machine' },
    { id: 13885345, description: 'an athlete training with dumbbells' },
    { id: 4162553, description: 'an athlete working out on a bench' },
    { id: 17706037, description: 'an athlete performing a lat pulldown' },
    { id: 3888343, description: 'an athlete in sportswear on a treadmill' },
    { id: 9644820, description: 'an athlete chalking their hands before a lift' },
    { id: 4720552, description: 'an athlete training with a medicine ball' },
    { id: 35540076, description: 'an athlete holding weights in a modern gym' },
    { id: 31783554, description: 'an athlete lifting heavy dumbbells' },
    { id: 17210048, description: 'an athlete stretching in a gym' },
    { id: 7672111, description: 'an athlete in activewear against a brick wall' },
    { id: 20594792, description: 'an athlete training in a gym, shot from behind' },
  ],
  yoga: [
    { id: 8436684, description: 'a yoga class with people of a range of ages and backgrounds' },
    { id: 26237096, description: 'a practitioner in activewear holding a pose in a bright studio' },
    { id: 8436610, description: 'a group holding poses during an indoor class' },
    { id: 7592735, description: 'a practitioner seated on a mat in sportswear' },
    { id: 3822218, description: 'a practitioner holding a standing bow pose' },
    { id: 8436574, description: 'people rolling out mats before a class' },
    { id: 4327147, description: 'a mixed group practising in a studio' },
    { id: 6303424, description: 'a practitioner carrying a mat past a studio window' },
  ],
  studio: [
    { id: 38470685, description: 'a calm studio with mats and blankets on a wooden floor' },
    { id: 37573625, description: 'a bright studio laid out with mats, balls, and props' },
    { id: 35215418, description: 'a spacious studio with wooden flooring' },
    { id: 7318664, description: 'rolled mats stacked on a studio rack' },
    { id: 8437013, description: 'mats and blankets arranged on a studio shelf' },
    { id: 4323341, description: 'a studio set up with aerial hammocks' },
  ],
  street: [
    { id: 1601162, description: 'someone in an oversized hoodie against an urban backdrop' },
    { id: 14217272, description: 'someone in a grey hoodie and shorts on a road' },
    { id: 11736787, description: 'someone in a black hoodie on a city street' },
    { id: 10837067, description: 'two people in hoodies outdoors' },
    { id: 18505351, description: 'someone in a white hoodie seated on a street kerb' },
    { id: 29600847, description: 'someone in casual streetwear in a city alley' },
    { id: 13356413, description: 'someone in a hoodie against a painted wall' },
    { id: 29463940, description: 'someone walking through a city in street style' },
    { id: 12638897, description: 'someone in a white hoodie outdoors' },
    { id: 30283425, description: 'someone in a white hoodie outdoors at night' },
    { id: 7230346, description: 'two people in hoodies against a painted wall' },
    { id: 5319513, description: 'two people in hoodies in an urban setting' },
  ],
  fabric: [
    { id: 28460324, description: 'rolls of dark fabric stacked closely together' },
    { id: 236748, description: 'rows of textile rolls stored in a mill' },
    { id: 6717035, description: 'yarn spools on a textile production line' },
    { id: 4614235, description: 'a range of textile materials laid out in a workshop' },
    { id: 8246743, description: 'thread spools on a production line' },
    { id: 31591460, description: 'a sewing machine threaded with orange spools' },
    { id: 17710109, description: 'a row of industrial sewing machines' },
    { id: 27893038, description: 'fabric being cut on a factory table' },
    { id: 31019572, description: 'workers operating sewing machines and sorting fabric' },
    { id: 8246480, description: 'an industrial yarn production line' },
  ],
} as const

export type PoolName = keyof typeof POOLS

/**
 * Which pool each media slot draws from.
 *
 * Matching is by filename prefix because that is what survives into the media
 * library — Payload appends a dedup suffix (`home-hero-4.jpg`), so the match is
 * a `startsWith` against the base name the seed asked for.
 *
 * Ordered most-specific first; the first match wins.
 */
const ASSIGNMENTS: Array<[prefix: string, pool: PoolName]> = [
  // --- Products ---------------------------------------------------------
  ['ascent-seamless-legging', 'trainingWomen'],
  ['baseline-rib-sports-bra', 'trainingWomen'],
  ['contour-crop-tank', 'yoga'],
  ['dartline-running-short', 'runningWomen'],
  ['loop-terry-jogger', 'street'],
  ['halo-longline-bra', 'runningWomen'],
  ['studio-wrap-top', 'yoga'],
  ['vector-training-tee', 'trainingMen'],
  ['meridian-lined-short', 'trainingMen'],
  ['kilter-compression-tight', 'trainingMen'],
  ['anchor-heavyweight-hoodie', 'street'],
  ['field-oversized-hoodie', 'street'],
  ['cadence-crew-sock', 'runningWomen'],
  ['transit-kit-bag', 'trainingMen'],
  ['drift-recovery-jacket', 'street'],

  // --- Collections ------------------------------------------------------
  ['collection-running', 'runningWomen'],
  ['collection-training', 'trainingWomen'],
  ['collection-yoga-and-studio', 'yoga'],
  ['collection-everyday-essentials', 'street'],
  ['collection-recovery', 'street'],
  ['collection-outdoor', 'runningWomen'],
  ['collection-women', 'trainingWomen'],
  ['collection-men', 'trainingMen'],
  ['collection-unisex', 'street'],
  ['collection-new-arrivals', 'street'],
  ['collection-best-sellers', 'trainingWomen'],
  ['collection-matching-sets', 'yoga'],
  ['collection-considered-materials', 'fabric'],
  ['collection-sale', 'street'],

  // --- Activity tiles ---------------------------------------------------
  ['activity-running', 'runningWomen'],
  ['activity-training', 'trainingWomen'],
  ['activity-yoga', 'yoga'],
  ['activity-studio', 'studio'],
  ['activity-recovery', 'street'],
  ['activity-everyday', 'street'],

  // --- Editorial --------------------------------------------------------
  ['home-hero-mobile', 'runningWomen'],
  ['home-hero', 'runningWomen'],
  ['campaign-hero', 'trainingWomen'],
  ['about-hero', 'fabric'],
  ['materials-hero', 'fabric'],
  ['sustainability-hero', 'fabric'],
  ['story-1', 'fabric'],
  ['story-2', 'fabric'],
  ['story-3', 'fabric'],
  ['newsletter', 'street'],
  ['og-default', 'runningWomen'],
  ['person-1', 'runningWomen'],
  ['person-2', 'trainingMen'],
  ['person-3', 'yoga'],
  ['ugc-', 'street'],

  // --- Journal ----------------------------------------------------------
  ['journal-how-to-stop-leggings', 'trainingWomen'],
  ['journal-first-5k', 'runningWomen'],
  ['journal-what-squat-proof', 'trainingWomen'],
  ['journal-recycled-polyester', 'fabric'],
  ['journal-twenty-minutes', 'street'],
  ['journal-why-we-grade', 'street'],
  ['journal-running-through', 'runningWomen'],
  ['journal-make-activewear-last', 'fabric'],
  ['journal-strength-training', 'trainingMen'],
  ['journal-sports-bra-support', 'trainingWomen'],
  ['journal-', 'trainingWomen'],
]

/** Resolve a media filename to its pool. Returns null for files to leave alone. */
export const poolForFilename = (filename: string): PoolName | null => {
  const base = filename.toLowerCase()

  // The wordmark is a logo, not a photograph. Never replace it.
  if (base.startsWith('kineta-')) return null

  for (const [prefix, pool] of ASSIGNMENTS) {
    if (base.startsWith(prefix)) return pool
  }
  return null
}

/**
 * Deterministic pick, so re-running the script produces an identical site and
 * a given slot keeps the same photograph.
 */
export const pickPhoto = (pool: PoolName, key: string): Photo => {
  const photos = POOLS[pool]
  let hash = 0
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0
  }
  return photos[hash % photos.length]
}

/** Pexels delivery URL, cropped to the exact dimensions we need. */
export const photoUrl = (id: number, width: number, height: number): string =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg` +
  `?auto=compress&cs=tinysrgb&fit=crop&w=${width}&h=${height}`

export const PEXELS_CREDIT =
  'Pexels — free to use under the Pexels Licence (https://www.pexels.com/license/). ' +
  'Copyright is cleared; a model release is NOT included. Replace before commercial trading.'
