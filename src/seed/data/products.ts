import { rich, type Line } from '../lexical'

/**
 * The seeded catalogue — 15 products across Women, Men, and Unisex.
 *
 * ## Product naming convention
 * `[Evocative single word] + [Fabric or construction cue] + [Garment type]`
 *   Ascent Seamless Legging · Meridian Lined Short · Anchor Heavyweight Hoodie
 *
 * The first word is ownable and reusable across a family (Ascent Legging,
 * Ascent Bra, Ascent Short become a matching set). The middle word is a factual
 * construction cue, which is what a shopper actually searches. The last word is
 * the plain garment name — never a coined one, because "Ascent Seamless
 * Legging" is findable and "Ascent Flowmotion" is not.
 *
 * All copy here is original. No product name, description, or fabric name is
 * taken from an existing brand.
 */

export type SeedColour = { name: string; hex: string; secondaryHex?: string }

/**
 * These unions mirror the select options in the Products collection. Declaring
 * them here means a typo in seed data is a compile error rather than a silently
 * dropped value at runtime.
 */
export type Category =
  | 'leggings' | 'sports-bras' | 'training-tops' | 'tanks' | 'shorts' | 'joggers'
  | 'hoodies' | 'jackets' | 'sweatshirts' | 't-shirts' | 'compression' | 'sets'
  | 'hats' | 'socks' | 'bags' | 'accessories'

export type Activity =
  | 'running' | 'training' | 'yoga' | 'studio' | 'recovery' | 'outdoor' | 'everyday'

export type Size = 'xxs' | 'xs' | 's' | 'm' | 'l' | 'xl' | 'xxl' | '3xl' | '4xl' | 'os'

export type Badge = 'none' | 'new' | 'bestSeller' | 'restock' | 'limited' | 'sale'

export type FitType = 'compressive' | 'second-skin' | 'regular' | 'relaxed' | 'oversized'

export type Rise = 'high' | 'mid' | 'cropped' | 'full' | 'na'

export type ShotType = 'model-full' | 'model-detail' | 'flat' | 'fabric' | 'motion'

export type SeedProduct = {
  key: string
  title: string
  slug: string
  gender: 'women' | 'men' | 'unisex'
  category: Category
  activities: Activity[]
  price: number
  compareAtPrice?: number
  onSale?: boolean
  badge?: Badge
  salesRank: number
  shortDescription: string
  description: Line[]
  colours: SeedColour[]
  sizes: Size[]
  skuBase: string
  fabricName: string
  composition: Array<{ material: string; percentage: number; isRecycled?: boolean }>
  weight: string
  opacity?: 'opaque' | 'standard' | 'light'
  features: Array<{ label: string; detail: string; icon?: string }>
  fit: {
    type: FitType
    rise: Rise
    notes: string
    modelNote: string
    sizeGuide: 'womens-bottoms' | 'womens-tops' | 'mens-tops' | 'mens-bottoms' | 'unisex'
  }
  care: string[]
  careNote: string
  sustainability: Array<{ claim: string; substantiated: boolean }>
  recycledPercent?: number
  collections: string[]
  tags: string[]
  seoTitle: string
  seoDescription: string
  focusKeyword: string
  secondaryKeywords: string[]
  /** Photography briefs — become the generated placeholder images. */
  shots: Array<{ brief: string; shotType: ShotType; colour?: string }>
  related: string[]
  crossSell: string[]
}

const CARE_TECHNICAL = [
  'Machine wash cold on a gentle cycle with like colours',
  'Do not use fabric softener — it coats the fibres and kills wicking',
  'Hang to dry, or tumble dry low',
  'Do not iron, bleach, or dry clean',
]

const CARE_FLEECE = [
  'Machine wash cold, inside out',
  'Wash with like fabrics to limit pilling',
  'Tumble dry low or hang to dry',
  'Do not bleach or dry clean',
]

export const seedProducts: SeedProduct[] = [
  // ---------------------------------------------------------------- WOMEN
  {
    key: 'ascent-legging',
    title: 'Ascent Seamless Legging',
    slug: 'ascent-seamless-legging',
    gender: 'women',
    category: 'leggings',
    activities: ['training', 'yoga', 'studio', 'everyday'],
    price: 6800,
    salesRank: 98,
    badge: 'bestSeller',
    shortDescription: 'Squat-tested, seam-free, and high enough to stay put through everything.',
    description: [
      'The Ascent is knitted as a single tube — no side seams to twist, chafe, or dig in when you fold forward. The waistband is a wide, bonded band that sits at the natural waist and stays there, whether you are deadlifting or sitting on a train for two hours.',
      { h3: 'Why it works' },
      'We knit density into the fabric exactly where it is needed: heavier through the seat and thigh for full opacity, lighter behind the knee and along the calf where you want air. That is a construction choice, not a coating, so it does not wash out.',
      { ul: [
        'Squat-tested at every size in the range, not just on a sample size',
        'Four-way stretch with high recovery — no bagging at the knee',
        'Flatlock gusset for a cleaner line and less pressure',
        'Hidden waistband pocket sized for a key and a card',
      ] },
      'If you are between sizes and want compression, size down. If you want it to feel like nothing, take your usual size.',
    ],
    colours: [
      { name: 'Ink', hex: '#111318' },
      { name: 'Slate', hex: '#4A5058' },
      { name: 'Clay', hex: '#B07254' },
      { name: 'Moss', hex: '#1F3D2B' },
      { name: 'Chalk Marl', hex: '#D8D2C8', secondaryHex: '#B8B0A4' },
    ],
    sizes: ['xxs', 'xs', 's', 'm', 'l', 'xl', 'xxl', '3xl', '4xl'],
    skuBase: 'KIN-ASC-LEG',
    fabricName: 'AIRGRID™ seamless knit',
    composition: [
      { material: 'recycled nylon', percentage: 72, isRecycled: true },
      { material: 'elastane', percentage: 28 },
    ],
    weight: '260gsm',
    opacity: 'opaque',
    features: [
      { label: 'Four-way stretch', detail: 'Moves with you in every direction and springs back.', icon: 'stretch' },
      { label: 'Fully opaque', detail: 'Squat-tested across the full XXS–4XL range.', icon: 'squatproof' },
      { label: 'Seam-free body', detail: 'Knitted in one piece — nothing to rub.', icon: 'seamless' },
      { label: 'Zoned breathability', detail: 'Open knit behind the knee, dense through the seat.', icon: 'breathable' },
    ],
    fit: {
      type: 'compressive',
      rise: 'high',
      notes: 'True to size for a supportive fit. Size down for firmer compression. The waistband is 12cm deep at size M and graded across the range.',
      modelNote: 'Model is 175cm and wears a size M.',
      sizeGuide: 'womens-bottoms',
    },
    care: CARE_TECHNICAL,
    careNote:
      'Washing cold and hanging to dry roughly doubles the useful life of elastane. Longevity is the most meaningful thing any of us can do about the footprint of a garment.',
    sustainability: [
      { claim: 'Knitted with 72% recycled nylon from post-industrial waste', substantiated: false },
      { claim: 'Seamless construction produces less offcut waste than a cut-and-sew equivalent', substantiated: false },
      { claim: 'Shipped in a recycled-content polybag', substantiated: false },
    ],
    recycledPercent: 72,
    collections: ['best-sellers', 'training', 'yoga-studio', 'womens', 'new-arrivals'],
    tags: ['leggings', 'high waisted', 'seamless', 'squat proof', 'gym'],
    seoTitle: 'Ascent Seamless Legging — squat-proof high-waisted leggings',
    seoDescription:
      'High-waisted seamless leggings with four-way stretch, a no-roll waistband, and full opacity. Squat-tested in every size from XXS to 4XL.',
    focusKeyword: 'seamless leggings',
    secondaryKeywords: ['high waisted leggings', 'squat proof leggings', 'gym leggings'],
    shots: [
      { brief: 'Full-length on model, front three-quarter, mid-lunge in a bright studio. Neutral seamless backdrop, hard directional light from the left.', shotType: 'model-full', colour: 'Ink' },
      { brief: 'Back view, standing, hands on waistband. Shows rear rise and seat coverage clearly.', shotType: 'model-full', colour: 'Ink' },
      { brief: 'Macro of the waistband and hidden pocket, fabric under slight tension.', shotType: 'fabric' },
      { brief: 'Flat lay on concrete, one leg folded to show the zoned knit behind the knee.', shotType: 'flat' },
      { brief: 'Full-length on model in Clay colourway, side profile, arms overhead.', shotType: 'model-full', colour: 'Clay' },
    ],
    related: ['baseline-bra', 'contour-tank', 'loop-jogger'],
    crossSell: ['baseline-bra', 'cadence-sock'],
  },

  {
    key: 'baseline-bra',
    title: 'Baseline Rib Sports Bra',
    slug: 'baseline-rib-sports-bra',
    gender: 'women',
    category: 'sports-bras',
    activities: ['training', 'yoga', 'studio', 'everyday'],
    price: 4200,
    salesRank: 94,
    badge: 'bestSeller',
    shortDescription: 'Medium support in a ribbed knit that holds its shape wash after wash.',
    description: [
      'A bra you can lift in and then wear for the rest of the day. The rib knit gives structure without a wire, the underband is wide enough to sit still, and the straps are cut to clear the trapezius so nothing digs in under a bar.',
      { h3: 'Support level' },
      'Medium — suited to lifting, yoga, pilates, and everyday wear. For running or anything with sustained impact, we would point you at the Halo Longline instead.',
      { ul: [
        'Removable cups, so you decide',
        'Wide bonded underband that does not roll',
        'Scoop neck, moderate back coverage',
        'Cut to sit under a barbell without pressure points',
      ] },
    ],
    colours: [
      { name: 'Ink', hex: '#111318' },
      { name: 'Chalk', hex: '#F6F4F0' },
      { name: 'Clay', hex: '#B07254' },
      { name: 'Moss', hex: '#1F3D2B' },
    ],
    sizes: ['xs', 's', 'm', 'l', 'xl', 'xxl', '3xl'],
    skuBase: 'KIN-BAS-BRA',
    fabricName: 'AIRGRID™ rib',
    composition: [
      { material: 'recycled polyester', percentage: 68, isRecycled: true },
      { material: 'elastane', percentage: 32 },
    ],
    weight: '240gsm',
    features: [
      { label: 'Medium support', detail: 'Built for lifting, studio work, and everyday wear.', icon: 'compression' },
      { label: 'Removable cups', detail: 'Take them out or leave them in.', icon: 'fit' },
      { label: 'No-roll underband', detail: 'Wide and bonded, so it stays where you put it.', icon: 'stretch' },
    ],
    fit: {
      type: 'second-skin',
      rise: 'na',
      notes: 'True to size. If you are between sizes and want more compression, size down — the rib has significant give.',
      modelNote: 'Model is 175cm, wears a UK 10, and is in a size S.',
      sizeGuide: 'womens-tops',
    },
    care: CARE_TECHNICAL,
    careNote: 'Remove the cups before washing so they keep their shape.',
    sustainability: [
      { claim: 'Made with 68% recycled polyester', substantiated: false },
      { claim: 'Dyed in a facility using a closed-loop water system', substantiated: false },
    ],
    recycledPercent: 68,
    collections: ['best-sellers', 'training', 'yoga-studio', 'womens'],
    tags: ['sports bra', 'ribbed', 'medium support', 'removable cups'],
    seoTitle: 'Baseline Rib Sports Bra — medium support, removable cups',
    seoDescription:
      'A ribbed medium-support sports bra with a wide no-roll underband and removable cups. Sizes XS–3XL.',
    focusKeyword: 'medium support sports bra',
    secondaryKeywords: ['ribbed sports bra', 'gym bra', 'yoga bra'],
    shots: [
      { brief: 'On model, front, arms relaxed. Shows neckline and strap placement. Warm neutral backdrop.', shotType: 'model-full', colour: 'Ink' },
      { brief: 'Back view showing strap width and back coverage.', shotType: 'model-detail', colour: 'Ink' },
      { brief: 'Macro of the rib texture and bonded underband edge.', shotType: 'fabric' },
      { brief: 'Flat lay, cups removed and placed alongside.', shotType: 'flat' },
    ],
    related: ['ascent-legging', 'halo-bra', 'contour-tank'],
    crossSell: ['ascent-legging'],
  },

  {
    key: 'contour-tank',
    title: 'Contour Crop Tank',
    slug: 'contour-crop-tank',
    gender: 'women',
    category: 'tanks',
    activities: ['training', 'studio', 'everyday'],
    price: 3400,
    salesRank: 72,
    badge: 'new',
    shortDescription: 'A cropped tank with a built-in shelf, cut to skim rather than cling.',
    description: [
      'Cut close through the shoulder and loose from the ribcage down, so it moves when you do without riding up. The built-in shelf gives light support — enough for studio work and everyday wear, layered over a bra for anything harder.',
      'The hem sits just above the natural waist, which is a deliberate choice: it reads as cropped without becoming a crop top you have to think about.',
    ],
    colours: [
      { name: 'Chalk', hex: '#F6F4F0' },
      { name: 'Ink', hex: '#111318' },
      { name: 'Sage', hex: '#8B9B7E' },
    ],
    sizes: ['xxs', 'xs', 's', 'm', 'l', 'xl', 'xxl', '3xl'],
    skuBase: 'KIN-CON-TNK',
    fabricName: 'FEATHERLINE™ jersey',
    composition: [
      { material: 'TENCEL™ Lyocell', percentage: 54 },
      { material: 'recycled polyester', percentage: 38, isRecycled: true },
      { material: 'elastane', percentage: 8 },
    ],
    weight: '160gsm',
    opacity: 'standard',
    features: [
      { label: 'Built-in shelf', detail: 'Light support, no extra layer needed.', icon: 'fit' },
      { label: 'Breathable blend', detail: 'Lyocell moves moisture away and keeps its cool.', icon: 'breathable' },
    ],
    fit: {
      type: 'relaxed',
      rise: 'cropped',
      notes: 'Relaxed through the body. Size down for a closer fit. The shelf is light support only.',
      modelNote: 'Model is 168cm and wears a size S.',
      sizeGuide: 'womens-tops',
    },
    care: CARE_TECHNICAL,
    careNote: 'Lyocell softens with every wash. Cold water keeps the colour.',
    sustainability: [
      { claim: 'Made with TENCEL™ Lyocell from certified wood sources', substantiated: false },
      { claim: '38% recycled polyester content', substantiated: false },
    ],
    recycledPercent: 38,
    collections: ['new-arrivals', 'everyday-essentials', 'womens', 'yoga-studio'],
    tags: ['tank', 'crop', 'built-in bra', 'lyocell'],
    seoTitle: 'Contour Crop Tank — cropped tank with built-in shelf bra',
    seoDescription:
      'A relaxed cropped tank in a breathable Lyocell blend with a light-support built-in shelf. XXS–3XL.',
    focusKeyword: 'crop tank with built in bra',
    secondaryKeywords: ['workout tank', 'cropped gym top', 'yoga tank'],
    shots: [
      { brief: 'On model, three-quarter, mid-movement so the hem lifts naturally. Soft daylight.', shotType: 'motion', colour: 'Chalk' },
      { brief: 'Detail of the shelf construction from the inside, garment turned out.', shotType: 'model-detail' },
      { brief: 'Flat lay on a linen surface, natural side light.', shotType: 'flat' },
    ],
    related: ['ascent-legging', 'baseline-bra', 'studio-wrap'],
    crossSell: ['ascent-legging'],
  },

  {
    key: 'dartline-short',
    title: 'Dartline Running Short',
    slug: 'dartline-running-short',
    gender: 'women',
    category: 'shorts',
    activities: ['running', 'training'],
    price: 4600,
    salesRank: 81,
    shortDescription: 'A 3-inch split-hem short with a bonded liner and a zip that lies flat.',
    description: [
      'Built for one thing: getting out of the way while you run. The split hem opens at the stride, the liner is bonded rather than stitched so there is no seam against skin, and the rear zip pocket is set flush so it does not bounce.',
      { ul: [
        '3in inseam with a 5cm side split',
        'Bonded brief liner — no leg seam',
        'Flush zip pocket that takes a phone',
        'Reflective trim at the rear hem',
      ] },
    ],
    colours: [
      { name: 'Ink', hex: '#111318' },
      { name: 'Ember', hex: '#FF4A1C' },
      { name: 'Slate', hex: '#4A5058' },
    ],
    sizes: ['xxs', 'xs', 's', 'm', 'l', 'xl', 'xxl'],
    skuBase: 'KIN-DAR-SHT',
    fabricName: 'DRYSHIFT™ ripstop',
    composition: [
      { material: 'recycled polyester', percentage: 88, isRecycled: true },
      { material: 'elastane', percentage: 12 },
    ],
    weight: '110gsm',
    features: [
      { label: 'Bonded liner', detail: 'No leg seam means nothing to chafe over distance.', icon: 'seamless' },
      { label: 'Fast drying', detail: 'Sheds moisture rather than holding it.', icon: 'sweat' },
      { label: 'Reflective trim', detail: 'Rear hem detail for low light.', icon: 'reflective' },
      { label: 'Secure pocket', detail: 'Flush rear zip, sized for a phone.', icon: 'pockets' },
    ],
    fit: {
      type: 'regular',
      rise: 'high',
      notes: 'True to size. The liner runs close — if you are between sizes, take the larger.',
      modelNote: 'Model is 172cm and wears a size S.',
      sizeGuide: 'womens-bottoms',
    },
    care: CARE_TECHNICAL,
    careNote: 'Rinse after coastal or trail runs — salt and grit are hard on the elastane.',
    sustainability: [
      { claim: 'Shell woven from 88% recycled polyester', substantiated: false },
      { claim: 'Bonded construction uses less thread and produces less waste than a stitched liner', substantiated: false },
    ],
    recycledPercent: 88,
    collections: ['running', 'womens', 'new-arrivals'],
    tags: ['running shorts', 'split hem', 'lined shorts', '3 inch'],
    seoTitle: 'Dartline Running Short — 3in split-hem short with liner',
    seoDescription:
      'Lightweight 3in running shorts with a bonded seam-free liner, flush zip pocket, and reflective rear trim.',
    focusKeyword: 'womens running shorts',
    secondaryKeywords: ['split hem running shorts', 'lined running shorts', '3 inch shorts'],
    shots: [
      { brief: 'Runner mid-stride on wet tarmac at dusk, shot low and from behind, city lights out of focus.', shotType: 'motion', colour: 'Ink' },
      { brief: 'Detail of the split hem and reflective trim catching a light source.', shotType: 'model-detail' },
      { brief: 'Flat lay showing the liner pulled out and the flush zip pocket.', shotType: 'flat' },
    ],
    related: ['ascent-legging', 'vector-tee', 'cadence-sock'],
    crossSell: ['baseline-bra', 'cadence-sock'],
  },

  {
    key: 'loop-jogger',
    title: 'Loop Terry Jogger',
    slug: 'loop-terry-jogger',
    gender: 'women',
    category: 'joggers',
    activities: ['recovery', 'everyday'],
    price: 7400,
    compareAtPrice: 8800,
    onSale: true,
    badge: 'sale',
    salesRank: 76,
    shortDescription: 'Loopback cotton terry, cut wide through the leg and tapered at the ankle.',
    description: [
      'The pair you reach for after training and then keep on. Loopback terry is the unbrushed side of a sweatshirt fabric — it breathes better than fleece and it does not go bobbly in a season.',
      'Cut wide through the thigh with a tapered ankle and a drawcord you can actually tie, because a flat cord that disappears into the waistband is a design failure everyone has learned to live with.',
    ],
    colours: [
      { name: 'Oat', hex: '#D8D2C8' },
      { name: 'Ink', hex: '#111318' },
      { name: 'Moss', hex: '#1F3D2B' },
    ],
    sizes: ['xs', 's', 'm', 'l', 'xl', 'xxl', '3xl'],
    skuBase: 'KIN-LOO-JOG',
    fabricName: 'SLOWLOOP™ terry',
    composition: [
      { material: 'organic cotton', percentage: 82 },
      { material: 'recycled polyester', percentage: 15, isRecycled: true },
      { material: 'elastane', percentage: 3 },
    ],
    weight: '340gsm',
    features: [
      { label: 'Loopback terry', detail: 'Breathes better than brushed fleece and pills less.', icon: 'breathable' },
      { label: 'Deep side pockets', detail: 'Actually deep enough for a phone.', icon: 'pockets' },
      { label: 'Built to last', detail: 'Reinforced at the pocket bag and crotch seam.', icon: 'durable' },
    ],
    fit: {
      type: 'relaxed',
      rise: 'high',
      notes: 'Relaxed. Take your usual size — these are meant to be roomy through the thigh.',
      modelNote: 'Model is 175cm and wears a size M.',
      sizeGuide: 'womens-bottoms',
    },
    care: CARE_FLEECE,
    careNote: 'Cotton terry softens for the first few washes then settles. Expect minimal shrinkage — the fabric is pre-shrunk.',
    sustainability: [
      { claim: 'Made with 82% organic cotton', substantiated: false },
      { claim: 'Undyed Oat colourway skips the dye process entirely', substantiated: false },
    ],
    recycledPercent: 15,
    collections: ['recovery', 'everyday-essentials', 'womens', 'sale', 'sustainable'],
    tags: ['joggers', 'terry', 'organic cotton', 'loungewear'],
    seoTitle: 'Loop Terry Jogger — organic cotton loopback joggers',
    seoDescription:
      'Relaxed loopback terry joggers in organic cotton, cut wide with a tapered ankle and deep pockets.',
    focusKeyword: 'organic cotton joggers',
    secondaryKeywords: ['womens joggers', 'terry joggers', 'recovery joggers'],
    shots: [
      { brief: 'On model, seated on a wooden bench, warm morning light through a window. Relaxed, unposed.', shotType: 'model-full', colour: 'Oat' },
      { brief: 'Detail of the drawcord and waistband, hands tying it.', shotType: 'model-detail' },
      { brief: 'Macro of the loopback terry texture.', shotType: 'fabric' },
    ],
    related: ['field-hoodie', 'contour-tank', 'anchor-hoodie'],
    crossSell: ['field-hoodie'],
  },

  {
    key: 'halo-bra',
    title: 'Halo Longline Bra',
    slug: 'halo-longline-bra',
    gender: 'women',
    category: 'sports-bras',
    activities: ['running', 'training'],
    price: 4800,
    salesRank: 68,
    shortDescription: 'High support in a longline cut, for running and everything with impact.',
    description: [
      'A genuinely high-support bra that does not look like safety equipment. The longline body spreads load across the ribcage rather than concentrating it in a narrow band, and the racer back keeps the straps clear of the shoulder joint.',
      { h3: 'Support level' },
      'High — built for running, HIIT, and court sports. Tested across the size range rather than on a single fit model.',
    ],
    colours: [
      { name: 'Ink', hex: '#111318' },
      { name: 'Slate', hex: '#4A5058' },
      { name: 'Ember', hex: '#FF4A1C' },
    ],
    sizes: ['xs', 's', 'm', 'l', 'xl', 'xxl', '3xl', '4xl'],
    skuBase: 'KIN-HAL-BRA',
    fabricName: 'DRYSHIFT™ power knit',
    composition: [
      { material: 'recycled nylon', percentage: 64, isRecycled: true },
      { material: 'elastane', percentage: 36 },
    ],
    weight: '280gsm',
    features: [
      { label: 'High support', detail: 'Built for running and sustained impact.', icon: 'compression' },
      { label: 'Longline body', detail: 'Spreads load across the ribcage instead of one band.', icon: 'fit' },
      { label: 'Moisture moving', detail: 'Wicks and dries rather than holding sweat.', icon: 'sweat' },
    ],
    fit: {
      type: 'compressive',
      rise: 'na',
      notes: 'Firm by design. Take your usual size — sizing down will not add support, only pressure.',
      modelNote: 'Model is 170cm, wears a UK 12, and is in a size M.',
      sizeGuide: 'womens-tops',
    },
    care: CARE_TECHNICAL,
    careNote: 'High-elastane fabrics lose recovery in heat. Never tumble dry this one.',
    sustainability: [
      { claim: 'Knitted with 64% recycled nylon', substantiated: false },
    ],
    recycledPercent: 64,
    collections: ['running', 'training', 'womens'],
    tags: ['sports bra', 'high support', 'longline', 'running bra'],
    seoTitle: 'Halo Longline Bra — high-support running sports bra',
    seoDescription:
      'High-support longline sports bra with a racer back, built for running and impact training. XS–4XL.',
    focusKeyword: 'high support sports bra',
    secondaryKeywords: ['running sports bra', 'longline sports bra', 'high impact bra'],
    shots: [
      { brief: 'Runner on a track, front on, mid-effort. Strong side light, sweat visible — honest rather than glossy.', shotType: 'motion', colour: 'Ink' },
      { brief: 'Back detail showing the racer construction and strap width.', shotType: 'model-detail' },
      { brief: 'Flat lay on dark concrete.', shotType: 'flat' },
    ],
    related: ['dartline-short', 'baseline-bra', 'ascent-legging'],
    crossSell: ['dartline-short'],
  },

  {
    key: 'studio-wrap',
    title: 'Studio Wrap Top',
    slug: 'studio-wrap-top',
    gender: 'women',
    category: 'training-tops',
    activities: ['yoga', 'studio', 'recovery'],
    price: 5200,
    salesRank: 54,
    badge: 'new',
    shortDescription: 'A long-sleeve wrap with thumbholes, cut to layer over anything.',
    description: [
      'The layer for the first ten minutes and the last ten minutes of a class. Lightweight, long in the body, with a crossover front that stays closed when you fold forward.',
      'Thumbholes are set into a proper cuff rather than punched through the sleeve, so they do not stretch out.',
    ],
    colours: [
      { name: 'Oat', hex: '#D8D2C8' },
      { name: 'Ink', hex: '#111318' },
      { name: 'Sage', hex: '#8B9B7E' },
    ],
    sizes: ['xs', 's', 'm', 'l', 'xl', 'xxl'],
    skuBase: 'KIN-STU-WRP',
    fabricName: 'FEATHERLINE™ jersey',
    composition: [
      { material: 'TENCEL™ Modal', percentage: 60 },
      { material: 'organic cotton', percentage: 34 },
      { material: 'elastane', percentage: 6 },
    ],
    weight: '180gsm',
    features: [
      { label: 'Bonded cuffs', detail: 'Thumbholes that keep their shape.', icon: 'durable' },
      { label: 'Wrap front', detail: 'Stays closed through forward folds.', icon: 'fit' },
    ],
    fit: {
      type: 'relaxed',
      rise: 'na',
      notes: 'Relaxed and long in the body. Take your usual size.',
      modelNote: 'Model is 168cm and wears a size S.',
      sizeGuide: 'womens-tops',
    },
    care: CARE_TECHNICAL,
    careNote: 'Wash cold and reshape while damp.',
    sustainability: [
      { claim: 'Made with TENCEL™ Modal and organic cotton', substantiated: false },
    ],
    collections: ['yoga-studio', 'new-arrivals', 'recovery', 'womens'],
    tags: ['wrap top', 'yoga top', 'long sleeve', 'thumbholes'],
    seoTitle: 'Studio Wrap Top — long-sleeve yoga wrap with thumbholes',
    seoDescription:
      'A lightweight long-sleeve wrap top for studio and recovery, with bonded thumbhole cuffs and a crossover front.',
    focusKeyword: 'yoga wrap top',
    secondaryKeywords: ['long sleeve yoga top', 'studio layer', 'thumbhole top'],
    shots: [
      { brief: 'On model in a bright studio, seated cross-legged, wrapping the top closed. Calm, natural light.', shotType: 'model-full', colour: 'Oat' },
      { brief: 'Cuff and thumbhole detail, hand raised.', shotType: 'model-detail' },
    ],
    related: ['contour-tank', 'ascent-legging', 'loop-jogger'],
    crossSell: ['ascent-legging'],
  },

  // ------------------------------------------------------------------ MEN
  {
    key: 'vector-tee',
    title: 'Vector Training Tee',
    slug: 'vector-training-tee',
    gender: 'men',
    category: 'training-tops',
    activities: ['training', 'running', 'everyday'],
    price: 3800,
    salesRank: 92,
    badge: 'bestSeller',
    shortDescription: 'A training tee that dries fast and does not cling in the wrong places.',
    description: [
      'Cut with a dropped rear hem and set-in sleeves that clear the shoulder on an overhead press. The knit is open enough to breathe under load and dense enough that it does not go transparent when it gets wet.',
      { ul: [
        'Wicks and dries fast',
        'Set-in sleeve for full overhead range',
        'Dropped rear hem — stays covered when you hinge',
        'Anti-odour finish that survives washing',
      ] },
    ],
    colours: [
      { name: 'Ink', hex: '#111318' },
      { name: 'Chalk', hex: '#F6F4F0' },
      { name: 'Slate', hex: '#4A5058' },
      { name: 'Moss', hex: '#1F3D2B' },
    ],
    sizes: ['xs', 's', 'm', 'l', 'xl', 'xxl', '3xl', '4xl'],
    skuBase: 'KIN-VEC-TEE',
    fabricName: 'DRYSHIFT™ mesh knit',
    composition: [
      { material: 'recycled polyester', percentage: 90, isRecycled: true },
      { material: 'elastane', percentage: 10 },
    ],
    weight: '140gsm',
    features: [
      { label: 'Fast drying', detail: 'Moves sweat out and dries between sets.', icon: 'sweat' },
      { label: 'Open knit', detail: 'Airflow where you generate the most heat.', icon: 'breathable' },
      { label: 'Anti-odour', detail: 'A finish that lasts through repeated washing.', icon: 'care' },
    ],
    fit: {
      type: 'regular',
      rise: 'na',
      notes: 'Regular. Size up for a looser fit through the chest.',
      modelNote: 'Model is 185cm with a 100cm chest and wears a size M.',
      sizeGuide: 'mens-tops',
    },
    care: CARE_TECHNICAL,
    careNote: 'Skip the fabric softener — it is the single fastest way to ruin a technical tee.',
    sustainability: [
      { claim: 'Knitted from 90% recycled polyester', substantiated: false },
    ],
    recycledPercent: 90,
    collections: ['best-sellers', 'training', 'running', 'mens'],
    tags: ['training tee', 'gym t-shirt', 'quick dry', 'mens'],
    seoTitle: 'Vector Training Tee — quick-dry men’s gym t-shirt',
    seoDescription:
      'A lightweight quick-drying training tee with an open knit, set-in sleeves, and a dropped rear hem. XS–4XL.',
    focusKeyword: 'mens training t-shirt',
    secondaryKeywords: ['gym t shirt', 'quick dry running shirt', 'workout tee'],
    shots: [
      { brief: 'On model mid-press in a raw concrete gym, hard overhead light, shot from slightly below.', shotType: 'motion', colour: 'Ink' },
      { brief: 'Macro of the mesh knit structure held to the light.', shotType: 'fabric' },
      { brief: 'Flat lay, sleeve folded to show the set-in construction.', shotType: 'flat' },
    ],
    related: ['meridian-short', 'kilter-tight', 'anchor-hoodie'],
    crossSell: ['meridian-short'],
  },

  {
    key: 'meridian-short',
    title: 'Meridian Lined Short',
    slug: 'meridian-lined-short',
    gender: 'men',
    category: 'shorts',
    activities: ['training', 'running', 'outdoor'],
    price: 5200,
    salesRank: 88,
    shortDescription: '7-inch shorts with a proper liner and pockets that hold a phone still.',
    description: [
      'The problem with most training shorts is the pocket: a phone in a loose mesh pocket swings. These have a zipped thigh pocket with a compression sleeve inside, so the phone stays flat against the leg.',
      { ul: [
        '7in inseam, articulated at the knee',
        'Bonded brief liner',
        'Zipped thigh pocket with a compression sleeve',
        'Two open hand pockets',
      ] },
    ],
    colours: [
      { name: 'Ink', hex: '#111318' },
      { name: 'Slate', hex: '#4A5058' },
      { name: 'Moss', hex: '#1F3D2B' },
      { name: 'Sand', hex: '#C9BFB2' },
    ],
    sizes: ['xs', 's', 'm', 'l', 'xl', 'xxl', '3xl'],
    skuBase: 'KIN-MER-SHT',
    fabricName: 'DRYSHIFT™ ripstop',
    composition: [
      { material: 'recycled polyester', percentage: 86, isRecycled: true },
      { material: 'elastane', percentage: 14 },
    ],
    weight: '130gsm',
    features: [
      { label: 'Secure phone pocket', detail: 'Zipped, with a compression sleeve so nothing swings.', icon: 'pockets' },
      { label: 'Bonded liner', detail: 'No leg seam, no chafing.', icon: 'seamless' },
      { label: 'Articulated knee', detail: 'Shaped to the joint, so it does not bind at depth.', icon: 'stretch' },
    ],
    fit: {
      type: 'regular',
      rise: 'mid',
      notes: 'True to size. The liner is close-fitting; size up if you prefer more room through the seat.',
      modelNote: 'Model is 185cm with a 81cm waist and wears a size M.',
      sizeGuide: 'mens-bottoms',
    },
    care: CARE_TECHNICAL,
    careNote: 'Close the zip before washing so it does not catch on other garments.',
    sustainability: [
      { claim: 'Shell woven from 86% recycled polyester', substantiated: false },
      { claim: 'Designed for repair — the liner can be replaced without discarding the short', substantiated: false },
    ],
    recycledPercent: 86,
    collections: ['best-sellers', 'training', 'running', 'mens', 'outdoor'],
    tags: ['training shorts', 'lined shorts', '7 inch', 'zip pocket'],
    seoTitle: 'Meridian Lined Short — 7in men’s training shorts with zip pocket',
    seoDescription:
      '7in lined training shorts with a bonded liner, an articulated knee, and a zipped thigh pocket that holds a phone flat.',
    focusKeyword: 'mens training shorts',
    secondaryKeywords: ['7 inch shorts', 'lined gym shorts', 'shorts with zip pocket'],
    shots: [
      { brief: 'On model stepping onto a box, side profile, gym environment with visible equipment.', shotType: 'motion', colour: 'Ink' },
      { brief: 'Phone being slid into the zipped thigh pocket, hand in frame.', shotType: 'model-detail' },
      { brief: 'Flat lay with the liner visible.', shotType: 'flat' },
    ],
    related: ['vector-tee', 'kilter-tight', 'anchor-hoodie'],
    crossSell: ['vector-tee', 'cadence-sock'],
  },

  {
    key: 'kilter-tight',
    title: 'Kilter Compression Tight',
    slug: 'kilter-compression-tight',
    gender: 'men',
    category: 'compression',
    activities: ['running', 'training', 'recovery'],
    price: 6400,
    salesRank: 61,
    shortDescription: 'Graduated compression for training under shorts or running on its own.',
    description: [
      'Compression that is actually graduated — firmer at the calf, easing through the thigh — rather than a uniformly tight tight. Flat seams throughout and a waistband that does not fold over when you sit down.',
      'Wear it under the Meridian short in winter, or on its own.',
    ],
    colours: [
      { name: 'Ink', hex: '#111318' },
      { name: 'Slate', hex: '#4A5058' },
    ],
    sizes: ['s', 'm', 'l', 'xl', 'xxl', '3xl'],
    skuBase: 'KIN-KIL-TGT',
    fabricName: 'DRYSHIFT™ power knit',
    composition: [
      { material: 'recycled nylon', percentage: 76, isRecycled: true },
      { material: 'elastane', percentage: 24 },
    ],
    weight: '220gsm',
    opacity: 'opaque',
    features: [
      { label: 'Graduated compression', detail: 'Firmer at the calf, easing upward.', icon: 'compression' },
      { label: 'Flat seams', detail: 'Nothing raised to rub under a short.', icon: 'seamless' },
      { label: 'Reflective detail', detail: 'Calf placement for low-light running.', icon: 'reflective' },
    ],
    fit: {
      type: 'compressive',
      rise: 'high',
      notes: 'Compressive by design. Take your usual size — sizing down restricts rather than supports.',
      modelNote: 'Model is 185cm and wears a size M.',
      sizeGuide: 'mens-bottoms',
    },
    care: CARE_TECHNICAL,
    careNote: 'Never tumble dry. Heat is what destroys elastane recovery.',
    sustainability: [{ claim: 'Knitted with 76% recycled nylon', substantiated: false }],
    recycledPercent: 76,
    collections: ['running', 'training', 'recovery', 'mens'],
    tags: ['compression tights', 'base layer', 'mens running tights'],
    seoTitle: 'Kilter Compression Tight — men’s graduated compression tights',
    seoDescription:
      'Graduated compression tights with flat seams and reflective calf detail, for training and running.',
    focusKeyword: 'mens compression tights',
    secondaryKeywords: ['running tights men', 'base layer tights', 'graduated compression'],
    shots: [
      { brief: 'Runner on an empty road at first light, side on, full length. Cold, blue-grey palette.', shotType: 'motion', colour: 'Ink' },
      { brief: 'Calf detail showing the reflective placement and flat seam.', shotType: 'model-detail' },
    ],
    related: ['meridian-short', 'vector-tee', 'drift-jacket'],
    crossSell: ['meridian-short'],
  },

  {
    key: 'anchor-hoodie',
    title: 'Anchor Heavyweight Hoodie',
    slug: 'anchor-heavyweight-hoodie',
    gender: 'men',
    category: 'hoodies',
    activities: ['recovery', 'everyday', 'outdoor'],
    price: 8800,
    salesRank: 79,
    shortDescription: '440gsm brushed fleece with a hood that actually stays up.',
    description: [
      'Heavy, in the way a good hoodie should be. 440gsm brushed-back fleece, a double-layer hood with a proper drawcord, and ribbing at the cuff and hem that has enough elastane to keep its shape after a year.',
      'Cut generously through the body without being oversized — this is a hoodie you wear, not one you disappear into.',
    ],
    colours: [
      { name: 'Ink', hex: '#111318' },
      { name: 'Oat', hex: '#D8D2C8' },
      { name: 'Moss', hex: '#1F3D2B' },
    ],
    sizes: ['xs', 's', 'm', 'l', 'xl', 'xxl', '3xl', '4xl'],
    skuBase: 'KIN-ANC-HOD',
    fabricName: 'SLOWLOOP™ heavy fleece',
    composition: [
      { material: 'organic cotton', percentage: 78 },
      { material: 'recycled polyester', percentage: 22, isRecycled: true },
    ],
    weight: '440gsm',
    features: [
      { label: 'Heavyweight fleece', detail: '440gsm, brushed on the inside only.', icon: 'weather' },
      { label: 'Double-layer hood', detail: 'Holds its shape up or down.', icon: 'durable' },
      { label: 'Built to last', detail: 'Bar-tacked at every stress point.', icon: 'durable' },
    ],
    fit: {
      type: 'regular',
      rise: 'na',
      notes: 'Generous regular fit. Take your usual size; size up only if you want it oversized.',
      modelNote: 'Model is 185cm and wears a size L.',
      sizeGuide: 'mens-tops',
    },
    care: CARE_FLEECE,
    careNote: 'Wash inside out and it will stay looking new far longer.',
    sustainability: [
      { claim: 'Made with 78% organic cotton', substantiated: false },
      { claim: 'Designed and constructed for a long service life rather than a season', substantiated: false },
    ],
    recycledPercent: 22,
    collections: ['recovery', 'everyday-essentials', 'mens', 'best-sellers'],
    tags: ['hoodie', 'heavyweight', 'organic cotton', 'fleece'],
    seoTitle: 'Anchor Heavyweight Hoodie — 440gsm organic cotton hoodie',
    seoDescription:
      'A 440gsm brushed-fleece hoodie in organic cotton, with a double-layer hood and bar-tacked stress points.',
    focusKeyword: 'heavyweight hoodie',
    secondaryKeywords: ['organic cotton hoodie', 'mens gym hoodie', '440gsm hoodie'],
    shots: [
      { brief: 'On model outdoors on a cold morning, hood up, breath visible. Muted natural light.', shotType: 'model-full', colour: 'Ink' },
      { brief: 'Macro of the brushed fleece interior against the flat face.', shotType: 'fabric' },
      { brief: 'Hood and drawcord detail, three-quarter rear.', shotType: 'model-detail' },
    ],
    related: ['loop-jogger', 'field-hoodie', 'drift-jacket'],
    crossSell: ['loop-jogger'],
  },

  // --------------------------------------------------------------- UNISEX
  {
    key: 'field-hoodie',
    title: 'Field Oversized Hoodie',
    slug: 'field-oversized-hoodie',
    gender: 'unisex',
    category: 'hoodies',
    activities: ['recovery', 'everyday'],
    price: 9200,
    salesRank: 85,
    badge: 'bestSeller',
    shortDescription: 'Deliberately oversized, in a fleece soft enough to justify it.',
    description: [
      'Dropped shoulders, a wide body, and a hem that sits low. Sized unisex, which here means it is drafted once and graded across a full range rather than being a men’s block with a different label.',
      'If you want it truly oversized, take a size up from your usual. If you want it to read as a normal fit, take your usual size.',
    ],
    colours: [
      { name: 'Oat', hex: '#D8D2C8' },
      { name: 'Ink', hex: '#111318' },
      { name: 'Clay', hex: '#B07254' },
      { name: 'Moss', hex: '#1F3D2B' },
    ],
    sizes: ['xxs', 'xs', 's', 'm', 'l', 'xl', 'xxl', '3xl', '4xl'],
    skuBase: 'KIN-FLD-HOD',
    fabricName: 'SLOWLOOP™ fleece',
    composition: [
      { material: 'organic cotton', percentage: 80 },
      { material: 'recycled polyester', percentage: 20, isRecycled: true },
    ],
    weight: '380gsm',
    features: [
      { label: 'Genuinely unisex', detail: 'Drafted once, graded XXS–4XL — not a resized men’s block.', icon: 'inclusive' },
      { label: 'Dropped shoulder', detail: 'Relaxed through the arm without excess fabric.', icon: 'fit' },
    ],
    fit: {
      type: 'oversized',
      rise: 'na',
      notes: 'Oversized by design. Size down for a standard fit, or up for a very loose one.',
      modelNote: 'Left model is 175cm in a size S; right model is 188cm in a size L.',
      sizeGuide: 'unisex',
    },
    care: CARE_FLEECE,
    careNote: 'Cold wash, inside out. Line drying keeps the shape.',
    sustainability: [
      { claim: 'Made with 80% organic cotton', substantiated: false },
      { claim: 'One unisex block means fewer patterns, fewer samples, and less sampling waste', substantiated: false },
    ],
    recycledPercent: 20,
    collections: ['best-sellers', 'everyday-essentials', 'unisex', 'recovery', 'sustainable'],
    tags: ['oversized hoodie', 'unisex', 'organic cotton'],
    seoTitle: 'Field Oversized Hoodie — unisex organic cotton hoodie',
    seoDescription:
      'An oversized unisex hoodie in 380gsm organic cotton fleece, graded across a full XXS–4XL range.',
    focusKeyword: 'oversized hoodie',
    secondaryKeywords: ['unisex hoodie', 'organic cotton hoodie', 'oversized sweatshirt'],
    shots: [
      { brief: 'Two models of different heights and body types side by side in the same colourway, showing the fit range honestly.', shotType: 'model-full', colour: 'Oat' },
      { brief: 'Three-quarter on model, hands in the pouch pocket, urban backdrop.', shotType: 'model-full', colour: 'Ink' },
      { brief: 'Flat lay showing the dropped shoulder seam.', shotType: 'flat' },
    ],
    related: ['anchor-hoodie', 'loop-jogger', 'transit-bag'],
    crossSell: ['loop-jogger'],
  },

  {
    key: 'cadence-sock',
    title: 'Cadence Crew Sock — three pack',
    slug: 'cadence-crew-sock-three-pack',
    gender: 'unisex',
    category: 'socks',
    activities: ['running', 'training', 'everyday'],
    price: 2200,
    salesRank: 66,
    shortDescription: 'Cushioned where it matters, thin where it does not. Three pairs.',
    description: [
      'Zoned cushioning under the heel and ball, a mesh panel across the instep, and a ribbed cuff that stays up. Reinforced at the toe and heel, which is where every sock eventually fails.',
      'Sold in threes because that is how people actually buy socks.',
    ],
    colours: [
      { name: 'Ink', hex: '#111318' },
      { name: 'Chalk', hex: '#F6F4F0' },
      { name: 'Mixed', hex: '#111318', secondaryHex: '#F6F4F0' },
    ],
    sizes: ['s', 'm', 'l'],
    skuBase: 'KIN-CAD-SOK',
    fabricName: 'DRYSHIFT™ knit',
    composition: [
      { material: 'recycled polyester', percentage: 58, isRecycled: true },
      { material: 'organic cotton', percentage: 34 },
      { material: 'elastane', percentage: 8 },
    ],
    weight: '200gsm',
    features: [
      { label: 'Zoned cushioning', detail: 'Padded under the heel and ball only.', icon: 'stretch' },
      { label: 'Reinforced', detail: 'Doubled at the toe and heel, where socks wear out.', icon: 'durable' },
    ],
    fit: {
      type: 'regular',
      rise: 'na',
      notes: 'S fits UK 3–5, M fits UK 6–8, L fits UK 9–12.',
      modelNote: '',
      sizeGuide: 'unisex',
    },
    care: CARE_TECHNICAL,
    careNote: 'Wash inside out to keep the cushioning lofted.',
    sustainability: [{ claim: 'Knitted with 58% recycled polyester', substantiated: false }],
    recycledPercent: 58,
    collections: ['everyday-essentials', 'running', 'unisex'],
    tags: ['socks', 'crew socks', 'three pack', 'running socks'],
    seoTitle: 'Cadence Crew Sock — cushioned running socks, three pack',
    seoDescription:
      'Zoned-cushion crew socks with a mesh instep and reinforced heel and toe. Three pairs per pack.',
    focusKeyword: 'running socks',
    secondaryKeywords: ['cushioned crew socks', 'gym socks', 'training socks'],
    shots: [
      { brief: 'Three pairs laid flat in a row on a pale surface, overhead, even light.', shotType: 'flat' },
      { brief: 'Macro of the zoned cushioning and mesh instep panel.', shotType: 'fabric' },
    ],
    related: ['dartline-short', 'meridian-short', 'transit-bag'],
    crossSell: ['meridian-short'],
  },

  {
    key: 'transit-bag',
    title: 'Transit Kit Bag',
    slug: 'transit-kit-bag',
    gender: 'unisex',
    category: 'bags',
    activities: ['training', 'everyday'],
    price: 7800,
    salesRank: 58,
    shortDescription: '32-litre kit bag with a wet compartment and a laptop sleeve that floats.',
    description: [
      'Sized to hold a full session — kit, shoes, and a laptop — without becoming a suitcase. The base compartment is a sealed wet pocket for what you have just trained in; the laptop sleeve is suspended off the base so a dropped bag does not land on your machine.',
      { ul: [
        '32 litres',
        'Sealed wet compartment at the base',
        'Suspended 16in laptop sleeve',
        'Water-resistant recycled shell',
      ] },
    ],
    colours: [
      { name: 'Ink', hex: '#111318' },
      { name: 'Moss', hex: '#1F3D2B' },
    ],
    sizes: ['os'],
    skuBase: 'KIN-TRA-BAG',
    fabricName: 'DRYSHIFT™ shell',
    composition: [{ material: 'recycled polyester', percentage: 100, isRecycled: true }],
    weight: '600D',
    features: [
      { label: 'Wet compartment', detail: 'Sealed and separate, at the base.', icon: 'weather' },
      { label: 'Suspended laptop sleeve', detail: 'Held off the base so a drop does not reach it.', icon: 'durable' },
      { label: 'Water resistant', detail: 'A DWR finish sheds a shower.', icon: 'weather' },
    ],
    fit: { type: 'regular', rise: 'na', notes: '32 litres. 52 × 30 × 26cm.', modelNote: '', sizeGuide: 'unisex' },
    care: ['Wipe clean with a damp cloth', 'Do not machine wash', 'Air dry fully before storing'],
    careNote: 'Reproof the DWR finish annually with a spray-on treatment to keep it shedding water.',
    sustainability: [
      { claim: 'Shell woven from 100% recycled polyester', substantiated: false },
      { claim: 'Repairable — zip pulls and straps can be replaced', substantiated: false },
    ],
    recycledPercent: 100,
    collections: ['everyday-essentials', 'unisex', 'sustainable'],
    tags: ['gym bag', 'kit bag', 'holdall', 'accessories'],
    seoTitle: 'Transit Kit Bag — 32L gym bag with wet compartment',
    seoDescription:
      'A 32-litre kit bag in recycled polyester with a sealed wet compartment and a suspended 16in laptop sleeve.',
    focusKeyword: 'gym bag',
    secondaryKeywords: ['kit bag', 'gym holdall', 'training bag with wet compartment'],
    shots: [
      { brief: 'Bag on a gym floor, packed and slightly open, kit spilling out. Shot from above at an angle.', shotType: 'flat' },
      { brief: 'Wet compartment open with a damp towel inside, showing the seal.', shotType: 'model-detail' },
      { brief: 'Carried on the shoulder, walking, three-quarter rear.', shotType: 'motion' },
    ],
    related: ['field-hoodie', 'cadence-sock', 'drift-jacket'],
    crossSell: ['cadence-sock'],
  },

  {
    key: 'drift-jacket',
    title: 'Drift Recovery Jacket',
    slug: 'drift-recovery-jacket',
    gender: 'unisex',
    category: 'jackets',
    activities: ['recovery', 'outdoor', 'everyday'],
    price: 12800,
    salesRank: 49,
    badge: 'limited',
    shortDescription: 'An insulated shell for the walk home. Packs into its own pocket.',
    description: [
      'The layer for immediately after — when you have stopped moving and the temperature has not. Lightly insulated, wind resistant, and light enough to live in a kit bag permanently.',
      'Packs into its own chest pocket, which is the only pocket detail on the jacket that is not there for warmth.',
    ],
    colours: [
      { name: 'Ink', hex: '#111318' },
      { name: 'Ember', hex: '#FF4A1C' },
      { name: 'Sand', hex: '#C9BFB2' },
    ],
    sizes: ['xs', 's', 'm', 'l', 'xl', 'xxl', '3xl'],
    skuBase: 'KIN-DRI-JKT',
    fabricName: 'DRYSHIFT™ ripstop shell',
    composition: [
      { material: 'recycled polyester shell', percentage: 100, isRecycled: true },
    ],
    weight: '40gsm shell / 60gsm fill',
    features: [
      { label: 'Packs into itself', detail: 'Folds into the chest pocket and clips to a bag.', icon: 'pockets' },
      { label: 'Wind resistant', detail: 'Tight ripstop weave blocks the chill after training.', icon: 'weather' },
      { label: 'Recycled fill', detail: 'Synthetic insulation that still warms when damp.', icon: 'recycled' },
    ],
    fit: {
      type: 'relaxed',
      rise: 'na',
      notes: 'Relaxed, cut to layer over a hoodie. Take your usual size.',
      modelNote: 'Model is 180cm and wears a size M.',
      sizeGuide: 'unisex',
    },
    care: [
      'Machine wash cold on a gentle cycle',
      'Tumble dry low to re-loft the insulation',
      'Do not iron, bleach, or dry clean',
    ],
    careNote:
      'Unlike most technical kit, this one benefits from a low tumble dry — it redistributes the fill.',
    sustainability: [
      { claim: 'Shell and fill both made from recycled polyester', substantiated: false },
      { claim: 'PFC-free water-repellent finish', substantiated: false },
    ],
    recycledPercent: 100,
    collections: ['recovery', 'outdoor', 'unisex', 'new-arrivals', 'sustainable'],
    tags: ['jacket', 'packable', 'insulated', 'recovery'],
    seoTitle: 'Drift Recovery Jacket — packable insulated training jacket',
    seoDescription:
      'A lightweight packable insulated jacket in recycled ripstop, with a PFC-free water-repellent finish.',
    focusKeyword: 'packable insulated jacket',
    secondaryKeywords: ['recovery jacket', 'lightweight training jacket', 'windproof jacket'],
    shots: [
      { brief: 'On model leaving a gym at night, jacket half-zipped, street lit from behind. Kit bag over shoulder.', shotType: 'model-full', colour: 'Ink' },
      { brief: 'Jacket packed into its own chest pocket, held in one hand for scale.', shotType: 'flat' },
      { brief: 'Macro of the ripstop grid pattern with water beading on it.', shotType: 'fabric' },
    ],
    related: ['anchor-hoodie', 'kilter-tight', 'transit-bag'],
    crossSell: ['transit-bag'],
  },
]

export type SeedVariant = {
  colour: string
  size: string
  sku: string
  price: number
  inventory: number
  lowStockThreshold: number
  status: 'active' | 'hidden' | 'discontinued'
  backorder: boolean
}

/** Build the full variant matrix for a product. */
export const buildVariants = (product: SeedProduct): SeedVariant[] => {
  const variants: SeedVariant[] = []
  const sizeCode = (size: string) => size.toUpperCase()

  product.colours.forEach((colour, colourIndex) => {
    product.sizes.forEach((size, sizeIndex) => {
      // Deterministic but uneven stock, so the storefront exercises its
      // in-stock, low-stock, and sold-out states without anyone editing data.
      const seed = (colourIndex * 7 + sizeIndex * 13 + product.title.length) % 23
      const inventory = seed === 0 ? 0 : seed < 4 ? seed : seed * 3

      variants.push({
        colour: colour.name,
        size,
        sku: `${product.skuBase}-${colour.name.slice(0, 3).toUpperCase()}-${sizeCode(size)}`,
        price: product.price,
        inventory,
        lowStockThreshold: 5,
        status: 'active',
        backorder: false,
      })
    })
  })

  return variants
}

export const richDescription = (product: SeedProduct) => rich(product.description)
