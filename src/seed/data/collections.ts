import { rich, type Line } from '../lexical'

/**
 * Seeded collections.
 *
 * Collection copy carries the SEO weight for the site: a collection page is
 * what ranks for "women's running shorts", not any individual product. Each
 * description is written for the shopper first and reads as guidance, which is
 * also what makes it rank.
 */

export type CollectionType = 'category' | 'activity' | 'department' | 'curated' | 'seasonal' | 'sale'
export type DefaultSort = '-salesRank' | '-publishedAt' | 'price' | '-price' | 'title'
export type Gender = 'women' | 'men' | 'unisex'
export type Activity =
  | 'running' | 'training' | 'yoga' | 'studio' | 'recovery' | 'outdoor' | 'everyday'

export type SeedCollection = {
  key: string
  title: string
  slug: string
  collectionType: CollectionType
  membership: 'manual' | 'rule' | 'both'
  displayOrder: number
  shortDescription: string
  description: Line[]
  defaultSort: DefaultSort
  rules?: {
    gender?: Gender[]
    activities?: Activity[]
    tags?: string[]
    onSaleOnly?: boolean
    newerThanDays?: number
  }
  seoTitle: string
  seoDescription: string
  focusKeyword: string
  heroBrief: string
  tileBrief: string
}

export const seedCollections: SeedCollection[] = [
  {
    key: 'new-arrivals',
    title: 'New Arrivals',
    slug: 'new-arrivals',
    collectionType: 'curated',
    membership: 'both',
    displayOrder: 10,
    defaultSort: '-publishedAt',
    rules: { newerThanDays: 45 },
    shortDescription: 'The most recent additions, updated as things land.',
    description: [
      'Everything that has arrived in the last few weeks. We release in small runs rather than seasonal drops — a piece goes live when it has passed wear testing, not when a calendar says so.',
    ],
    seoTitle: 'New Arrivals — the latest KINETA activewear',
    seoDescription:
      'The newest KINETA pieces, from seamless leggings to packable jackets. Released in small runs as they pass wear testing.',
    focusKeyword: 'new activewear',
    heroBrief: 'Group of three athletes walking toward camera in the latest pieces, urban street at golden hour, wide crop.',
    tileBrief: 'Flat lay of four new-season pieces arranged on concrete, overhead, hard shadow.',
  },
  {
    key: 'best-sellers',
    title: 'Best Sellers',
    slug: 'best-sellers',
    collectionType: 'curated',
    membership: 'manual',
    displayOrder: 20,
    defaultSort: '-salesRank',
    shortDescription: 'The pieces people come back for.',
    description: [
      'Ranked by what actually reorders, not by what we would like to sell. If something appears here it is because a lot of people bought it twice.',
    ],
    seoTitle: 'Best Sellers — most popular KINETA activewear',
    seoDescription:
      'Our most reordered pieces — seamless leggings, training tees, and the hoodie people buy in a second colour.',
    focusKeyword: 'best selling activewear',
    heroBrief: 'Single athlete mid-set in the Ascent legging and Baseline bra, gym environment, strong side light.',
    tileBrief: 'Three best-selling products stacked and photographed from above on a warm neutral background.',
  },
  {
    key: 'womens',
    title: 'Women',
    slug: 'women',
    collectionType: 'department',
    membership: 'rule',
    displayOrder: 30,
    defaultSort: '-salesRank',
    rules: { gender: ['women'] },
    shortDescription: 'Leggings, bras, tops, shorts, and layers — XXS to 4XL.',
    description: [
      'Every women’s piece we make, graded across a full XXS–4XL range. That grading is done properly: each size is drafted and fit-tested rather than scaled up from a size 10, which is why the waistband depth and the seat coverage change as the size does.',
      { h3: 'Where to start' },
      'If you train indoors, the **Ascent Seamless Legging** and **Baseline Rib Sports Bra** cover most of it. If you run, look at the **Dartline Short** and the **Halo Longline Bra** instead — different support, different priorities.',
    ],
    seoTitle: 'Women’s Activewear — leggings, sports bras, and training kit',
    seoDescription:
      'Women’s activewear for training, running, yoga, and everyday wear. Squat-tested leggings, supportive bras, and considered layers in XXS–4XL.',
    focusKeyword: 'womens activewear',
    heroBrief: 'Woman stretching against a studio wall, full length, calm natural light, shot from slightly below.',
    tileBrief: 'Woman in a matching set, three-quarter, neutral studio backdrop.',
  },
  {
    key: 'mens',
    title: 'Men',
    slug: 'men',
    collectionType: 'department',
    membership: 'rule',
    displayOrder: 40,
    defaultSort: '-salesRank',
    rules: { gender: ['men'] },
    shortDescription: 'Training tops, shorts, tights, and layers built for load.',
    description: [
      'Men’s kit designed around how the garment behaves under load — sleeves that clear the shoulder overhead, shorts with a pocket that holds a phone still, and a hoodie heavy enough to be worth owning.',
    ],
    seoTitle: 'Men’s Activewear — training tops, shorts, and compression',
    seoDescription:
      'Men’s training and running kit: quick-dry tees, lined shorts with secure pockets, graduated compression tights, and heavyweight fleece.',
    focusKeyword: 'mens activewear',
    heroBrief: 'Man mid-row on a machine, gym environment, shot tight, hard directional light.',
    tileBrief: 'Man in a training tee and lined shorts, front on, concrete backdrop.',
  },
  {
    key: 'unisex',
    title: 'Unisex',
    slug: 'unisex',
    collectionType: 'department',
    membership: 'rule',
    displayOrder: 50,
    defaultSort: '-salesRank',
    rules: { gender: ['unisex'] },
    shortDescription: 'One block, graded across the whole range.',
    description: [
      'Our unisex pieces are drafted once and graded from XXS to 4XL — not a men’s pattern relabelled. That matters most on the oversized fleece, where the shoulder drop and body width need to work across a genuinely wide range of bodies.',
    ],
    seoTitle: 'Unisex Activewear — hoodies, tees, and accessories',
    seoDescription:
      'Unisex hoodies, sweatshirts, socks, and bags, drafted as one block and graded across a full XXS–4XL range.',
    focusKeyword: 'unisex activewear',
    heroBrief: 'Two people of different builds in the same oversized hoodie, standing together, showing the fit range honestly.',
    tileBrief: 'Oversized hoodie on a hanger against a plain wall, soft light.',
  },
  {
    key: 'running',
    title: 'Running',
    slug: 'running',
    collectionType: 'activity',
    membership: 'rule',
    displayOrder: 60,
    defaultSort: '-salesRank',
    rules: { activities: ['running'] },
    shortDescription: 'Light, fast-drying, and free of anything that chafes.',
    description: [
      'Running kit fails in specific ways: seams rub, pockets swing, fabric holds water. Everything here is built against those three problems — bonded liners rather than stitched, compression pockets rather than open mesh, and knits that shed moisture instead of absorbing it.',
      { h3: 'Layering for the cold' },
      'Under about 8°C, the **Kilter Compression Tight** under the **Meridian Short** works better than a single heavier layer, because you can shed the outer one without stopping.',
    ],
    seoTitle: 'Running Clothing — shorts, tights, and layers for runners',
    seoDescription:
      'Running kit designed against chafing, bounce, and water retention: bonded liners, secure pockets, reflective detail, and fast-drying knits.',
    focusKeyword: 'running clothing',
    heroBrief: 'Runner on wet tarmac at dusk, mid-stride, shot from low and behind, city lights bokeh.',
    tileBrief: 'Runner’s legs in motion on a track, tight crop, shallow depth of field.',
  },
  {
    key: 'training',
    title: 'Training',
    slug: 'training',
    collectionType: 'activity',
    membership: 'rule',
    displayOrder: 70,
    defaultSort: '-salesRank',
    rules: { activities: ['training'] },
    shortDescription: 'For lifting, intervals, and anything that puts kit under load.',
    description: [
      'Kit for the gym floor. Opaque under a squat, unrestricted overhead, and stable enough that you are not adjusting it between sets.',
    ],
    seoTitle: 'Training Apparel — gym clothing for lifting and intervals',
    seoDescription:
      'Gym and training apparel built for load: squat-tested leggings, overhead-friendly tees, and supportive bras.',
    focusKeyword: 'training apparel',
    heroBrief: 'Athlete at the bottom of a squat, barbell loaded, gym floor, shot at hip height.',
    tileBrief: 'Chalked hands on a barbell, tight crop, hard light.',
  },
  {
    key: 'yoga-studio',
    title: 'Yoga & Studio',
    slug: 'yoga-and-studio',
    collectionType: 'activity',
    membership: 'rule',
    displayOrder: 80,
    defaultSort: '-salesRank',
    rules: { activities: ['yoga', 'studio'] },
    shortDescription: 'Soft, quiet, and cut to stay put through inversions.',
    description: [
      'Studio kit has a different job: it needs to stay where it is through a forward fold and an inversion, and it needs to be quiet — no crinkle, no slip. Softer hands, higher rises, and hems that do not travel.',
    ],
    seoTitle: 'Yoga & Studio Clothing — leggings, wraps, and tops',
    seoDescription:
      'Yoga and studio apparel with high rises that stay put, soft breathable knits, and layers cut for warming up and cooling down.',
    focusKeyword: 'yoga clothing',
    heroBrief: 'Person in a downward dog on a wooden studio floor, morning light through tall windows, shot wide.',
    tileBrief: 'Rolled mat and folded studio wrap on a bench, natural light.',
  },
  {
    key: 'everyday-essentials',
    title: 'Everyday Essentials',
    slug: 'everyday-essentials',
    collectionType: 'curated',
    membership: 'rule',
    displayOrder: 90,
    defaultSort: '-salesRank',
    rules: { activities: ['everyday'] },
    shortDescription: 'The pieces that do not care whether you trained today.',
    description: [
      'Activewear earns its place by being worn on the days you do not train. These are the pieces cut and finished to hold up to that — nothing that reads as gym kit in a coffee shop.',
    ],
    seoTitle: 'Everyday Essentials — athleisure for daily wear',
    seoDescription:
      'Comfortable everyday activewear: organic cotton joggers, oversized hoodies, breathable tanks, and cushioned socks.',
    focusKeyword: 'athleisure',
    heroBrief: 'Person walking a dog on a city street, unposed, wearing joggers and an oversized hoodie. Overcast light.',
    tileBrief: 'Folded stack of everyday pieces on a linen surface, overhead.',
  },
  {
    key: 'recovery',
    title: 'Recovery',
    slug: 'recovery',
    collectionType: 'activity',
    membership: 'rule',
    displayOrder: 100,
    defaultSort: '-salesRank',
    rules: { activities: ['recovery'] },
    shortDescription: 'What you put on when you stop.',
    description: [
      'The layer for the twenty minutes after training, when your body temperature drops faster than the weather does. Warm, loose, and easy to get on over damp kit.',
    ],
    seoTitle: 'Recovery Wear — post-training layers and loungewear',
    seoDescription:
      'Post-training recovery layers: heavyweight fleece, loopback terry joggers, and a packable insulated jacket.',
    focusKeyword: 'recovery wear',
    heroBrief: 'Athlete sitting on a gym bench pulling a hoodie over their head, session finished, low warm light.',
    tileBrief: 'Insulated jacket draped over a bench with a water bottle, moody light.',
  },
  {
    key: 'outdoor',
    title: 'Outdoor',
    slug: 'outdoor',
    collectionType: 'activity',
    membership: 'rule',
    displayOrder: 110,
    defaultSort: '-salesRank',
    rules: { activities: ['outdoor'] },
    shortDescription: 'For training that does not happen indoors.',
    description: [
      'Wind, rain, and cold change what kit needs to do. Water-resistant finishes, packable layers, and reflective detail where it is actually visible from a car.',
    ],
    seoTitle: 'Outdoor Training Kit — weather-ready layers',
    seoDescription:
      'Outdoor training apparel with water-resistant finishes, packable insulation, and reflective detail for low light.',
    focusKeyword: 'outdoor training clothing',
    heroBrief: 'Runner on an exposed coastal path in poor weather, wide landscape crop, figure small in frame.',
    tileBrief: 'Jacket shell with water beading on it, macro, cold blue light.',
  },
  {
    key: 'matching-sets',
    title: 'Matching Sets',
    slug: 'matching-sets',
    collectionType: 'curated',
    membership: 'manual',
    displayOrder: 120,
    defaultSort: '-salesRank',
    shortDescription: 'Pieces cut and dyed to go together.',
    description: [
      'Colour matching across two different fabrics is harder than it sounds — a knit and a woven take dye differently. These are dyed in the same lot so they actually match rather than nearly matching.',
    ],
    seoTitle: 'Matching Sets — co-ord activewear sets',
    seoDescription:
      'Matching activewear sets, dyed in the same lot so the colours genuinely align across different fabrics.',
    focusKeyword: 'matching activewear sets',
    heroBrief: 'Model in a full matching set, front on, seamless studio backdrop in a tone that complements the set.',
    tileBrief: 'Legging and bra in the same colourway laid flat together, overhead.',
  },
  {
    key: 'sustainable',
    title: 'Considered Materials',
    slug: 'considered-materials',
    collectionType: 'curated',
    membership: 'manual',
    displayOrder: 130,
    defaultSort: '-salesRank',
    shortDescription: 'Pieces where the material choices go furthest.',
    description: [
      'We are not going to tell you these pieces are sustainable. They are the ones where we have made the most progress on material choice — higher recycled content, organic cotton, or a construction that produces less waste.',
      { h3: 'What we can and cannot claim' },
      'Recycled content percentages come from our suppliers and are stated on each product page. We have not commissioned third-party verification of those figures, and until we have, we will not describe them as certified.',
      { quote: 'The most environmentally useful thing about any garment is how long you keep it.' },
    ],
    seoTitle: 'Considered Materials — recycled and organic activewear',
    seoDescription:
      'Activewear made with recycled polyester, recycled nylon, and organic cotton. Specific, qualified material claims — no vague environmental promises.',
    focusKeyword: 'sustainable activewear',
    heroBrief: 'Close crop of recycled yarn on a cone in a mill, industrial but warm. Honest, not idealised.',
    tileBrief: 'Fabric swatches fanned out showing texture differences, overhead, natural light.',
  },
  {
    key: 'sale',
    title: 'Sale',
    slug: 'sale',
    collectionType: 'sale',
    membership: 'rule',
    displayOrder: 200,
    defaultSort: '-salesRank',
    rules: { onSaleOnly: true },
    shortDescription: 'Reduced because we are moving on from the colourway, not the quality.',
    description: [
      'Everything here is a full-quality piece being cleared for a specific reason — a colourway we are retiring, or an over-run. The compare-at price shown is the price the item genuinely sold at.',
    ],
    seoTitle: 'Sale — discounted activewear',
    seoDescription:
      'Reduced activewear from current ranges. Every compare-at price shown is a price the item genuinely sold at.',
    focusKeyword: 'activewear sale',
    heroBrief: 'Rail of hanging garments in a bright stockroom, shot straight on, honest and unstyled.',
    tileBrief: 'Simple typographic tile — no photography needed for this one.',
  },
]

export const richCollectionDescription = (collection: SeedCollection) => rich(collection.description)
