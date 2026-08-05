import { rich, type Line } from '../lexical'

/** Size guides. Measurements are of the body, in centimetres. */
export const seedSizeGuides = [
  {
    key: 'womens-bottoms',
    title: 'Women’s bottoms',
    slug: 'womens-bottoms',
    appliesTo: 'Women’s leggings, shorts, and joggers',
    measurements: [
      { label: 'Waist', howToMeasure: 'Around the narrowest part of your waist, above the navel.' },
      { label: 'Hip', howToMeasure: 'Around the fullest part of your hips and seat.' },
      { label: 'Inseam', howToMeasure: 'From the crotch to the ankle bone, down the inside leg.' },
    ],
    rows: [
      { size: 'XXS', values: ['58–62', '84–88', '76'] },
      { size: 'XS', values: ['63–67', '89–93', '77'] },
      { size: 'S', values: ['68–73', '94–98', '78'] },
      { size: 'M', values: ['74–79', '99–104', '79'] },
      { size: 'L', values: ['80–86', '105–111', '80'] },
      { size: 'XL', values: ['87–94', '112–119', '81'] },
      { size: 'XXL', values: ['95–103', '120–128', '82'] },
      { size: '3XL', values: ['104–113', '129–138', '83'] },
      { size: '4XL', values: ['114–124', '139–149', '84'] },
    ],
    note: 'Between sizes? Size down for firmer compression, size up for comfort. Our leggings have significant stretch.',
  },
  {
    key: 'womens-tops',
    title: 'Women’s tops and bras',
    slug: 'womens-tops',
    appliesTo: 'Women’s tops, tanks, and sports bras',
    measurements: [
      { label: 'Bust', howToMeasure: 'Around the fullest part of your bust, tape level at the back.' },
      { label: 'Underbust', howToMeasure: 'Directly beneath the bust, where a band would sit.' },
      { label: 'Waist', howToMeasure: 'Around the narrowest part of your waist.' },
    ],
    rows: [
      { size: 'XS', values: ['79–83', '66–70', '63–67'] },
      { size: 'S', values: ['84–89', '71–76', '68–73'] },
      { size: 'M', values: ['90–95', '77–82', '74–79'] },
      { size: 'L', values: ['96–103', '83–90', '80–86'] },
      { size: 'XL', values: ['104–112', '91–99', '87–94'] },
      { size: 'XXL', values: ['113–122', '100–109', '95–103'] },
      { size: '3XL', values: ['123–133', '110–120', '104–113'] },
      { size: '4XL', values: ['134–145', '121–132', '114–124'] },
    ],
    note: 'For bras, underbust is the measurement that matters most. If you are between sizes on bust but not underbust, go by underbust.',
  },
  {
    key: 'mens-tops',
    title: 'Men’s tops',
    slug: 'mens-tops',
    appliesTo: 'Men’s tees, tops, and hoodies',
    measurements: [
      { label: 'Chest', howToMeasure: 'Around the fullest part of your chest, under the arms.' },
      { label: 'Waist', howToMeasure: 'Around your natural waist, at the navel.' },
      { label: 'Sleeve', howToMeasure: 'From the shoulder point to the wrist bone.' },
    ],
    rows: [
      { size: 'XS', values: ['86–91', '71–76', '61'] },
      { size: 'S', values: ['92–97', '77–82', '63'] },
      { size: 'M', values: ['98–104', '83–89', '65'] },
      { size: 'L', values: ['105–112', '90–97', '66'] },
      { size: 'XL', values: ['113–121', '98–106', '67'] },
      { size: 'XXL', values: ['122–131', '107–116', '68'] },
      { size: '3XL', values: ['132–142', '117–127', '69'] },
      { size: '4XL', values: ['143–154', '128–139', '70'] },
    ],
    note: 'Chest is the measurement to size by. Our regular fit allows roughly 10cm of ease.',
  },
  {
    key: 'mens-bottoms',
    title: 'Men’s bottoms',
    slug: 'mens-bottoms',
    appliesTo: 'Men’s shorts, joggers, and tights',
    measurements: [
      { label: 'Waist', howToMeasure: 'Around your natural waist, where the waistband sits.' },
      { label: 'Hip', howToMeasure: 'Around the fullest part of your seat.' },
      { label: 'Inseam', howToMeasure: 'From the crotch to the ankle bone.' },
    ],
    rows: [
      { size: 'S', values: ['74–79', '89–94', '79'] },
      { size: 'M', values: ['80–86', '95–101', '81'] },
      { size: 'L', values: ['87–94', '102–109', '83'] },
      { size: 'XL', values: ['95–103', '110–118', '84'] },
      { size: 'XXL', values: ['104–113', '119–128', '85'] },
      { size: '3XL', values: ['114–124', '129–139', '86'] },
    ],
    note: 'Short inseams are measured to the hem, not the ankle: the Meridian is 18cm (7in) and the Dartline is 8cm (3in).',
  },
  {
    key: 'unisex',
    title: 'Unisex',
    slug: 'unisex',
    appliesTo: 'Unisex hoodies, sweatshirts, and tees',
    measurements: [
      { label: 'Chest', howToMeasure: 'Around the fullest part of your chest.' },
      { label: 'Body length', howToMeasure: 'From the highest shoulder point to the hem.' },
      { label: 'Garment chest', howToMeasure: 'The finished garment, pit to pit, doubled.' },
    ],
    rows: [
      { size: 'XXS', values: ['78–84', '62', '104'] },
      { size: 'XS', values: ['85–91', '64', '110'] },
      { size: 'S', values: ['92–98', '66', '116'] },
      { size: 'M', values: ['99–106', '68', '124'] },
      { size: 'L', values: ['107–115', '70', '132'] },
      { size: 'XL', values: ['116–125', '72', '140'] },
      { size: 'XXL', values: ['126–136', '74', '150'] },
      { size: '3XL', values: ['137–148', '76', '160'] },
      { size: '4XL', values: ['149–160', '78', '170'] },
    ],
    note: 'Our unisex pieces are cut oversized. The garment chest column is the finished measurement, so you can compare it against something you already own.',
  },
]

/** FAQs. Written to answer fully in the first sentence — required for FAQ schema. */
export type FaqCategory =
  | 'ordering' | 'shipping' | 'returns' | 'sizing' | 'care' | 'materials' | 'account'

export const seedFaqs: Array<{
  question: string
  answer: Line[]
  category: FaqCategory
  displayOrder: number
}> = [
  {
    question: 'How long does delivery take?',
    answer: [
      'US standard shipping takes three to five business days, and expedited shipping ordered before 2pm ET arrives within two business days. [PLACEHOLDER: confirm against your actual carrier contract before publishing.]',
      'International shipping times vary by destination and are shown at checkout.',
    ],
    category: 'shipping',
    displayOrder: 10,
  },
  {
    question: 'Is shipping free?',
    answer: [
      'US shipping is free on orders over $75, and $4.95 below that. Expedited and international rates are shown at checkout before you pay.',
    ],
    category: 'shipping',
    displayOrder: 20,
  },
  {
    question: 'Can I return something?',
    answer: [
      'Yes — you have 30 days from delivery to return anything unworn with its tags attached, for a full refund. [PLACEHOLDER: this must match your published returns policy and the consumer protection rules of every market you sell into. US federal law does not mandate a return window, but several states regulate how a refund policy must be disclosed; the UK and EU add a separate statutory 14-day cancellation right.]',
      'Underwear and socks cannot be returned once the hygiene seal is broken, for health reasons.',
    ],
    category: 'returns',
    displayOrder: 10,
  },
  {
    question: 'How do I exchange for a different size?',
    answer: [
      'Start a return for the item you have and place a new order for the size you want — that way the size you need is reserved immediately rather than waiting for your return to arrive.',
      'If the size you want is out of stock, contact us and we will hold one for you when it lands.',
    ],
    category: 'returns',
    displayOrder: 20,
  },
  {
    question: 'What size should I take?',
    answer: [
      'Take your usual size in most pieces — every product page has a size guide with body measurements and a fit note telling you where that specific garment runs small or large.',
      'If you are between sizes on leggings: size down if you want compression, size up if you want it to feel like nothing.',
    ],
    category: 'sizing',
    displayOrder: 10,
  },
  {
    question: 'Are your leggings squat-proof?',
    answer: [
      'Yes — the Ascent Seamless Legging is squat-tested at every size in the range, not just on a fit model. The knit is denser through the seat and thigh, which is a construction choice rather than a coating, so it does not wash out.',
      'Lighter-weight pieces are labelled as such on the product page under Fabric.',
    ],
    category: 'sizing',
    displayOrder: 20,
  },
  {
    question: 'What sizes do you make?',
    answer: [
      'XXS to 4XL wherever the pattern allows it. Where a style cannot be graded across the full range — the Halo Longline Bra starts at XS, for example — the product page says so rather than quietly offering fewer sizes.',
      'Each size is drafted and fit-tested rather than scaled up from a single sample size.',
    ],
    category: 'sizing',
    displayOrder: 30,
  },
  {
    question: 'How should I wash technical fabrics?',
    answer: [
      'Cold, gentle cycle, no fabric softener, and hang to dry. Fabric softener coats the fibres and destroys wicking, and heat is what kills elastane recovery — those two things account for almost every "it stopped fitting" complaint.',
      'Wash technical pieces with like fabrics and turn fleece inside out to limit pilling.',
    ],
    category: 'care',
    displayOrder: 10,
  },
  {
    question: 'Why do my leggings pill?',
    answer: [
      'Pilling is caused by abrasion — usually from washing with towels, denim, or anything with a zip. Washing inside out on a gentle cycle with similar fabrics prevents nearly all of it.',
      'If a piece pills within the first few wears under normal use, contact us: that is a fault, not wear.',
    ],
    category: 'care',
    displayOrder: 20,
  },
  {
    question: 'What are your clothes made from?',
    answer: [
      'Mostly recycled polyester and recycled nylon for technical pieces, and organic cotton for fleece and terry. The exact fibre breakdown is listed on every product page under Fabric.',
      '[PLACEHOLDER] Recycled content figures come from supplier declarations and have not been independently verified. We will not describe them as certified until they are.',
    ],
    category: 'materials',
    displayOrder: 10,
  },
  {
    question: 'Are your products ethically made?',
    answer: [
      '[PLACEHOLDER] This answer must be written once you have real supplier relationships and audit records. Do not publish a claim about working conditions, wages, or factory standards that you cannot evidence — it is both unlawful and, if wrong, seriously harmful.',
      'Until then, say what is true: which countries production takes place in, and what your supplier due-diligence process is.',
    ],
    category: 'materials',
    displayOrder: 20,
  },
  {
    question: 'How do I track my order?',
    answer: [
      'You will get a tracking link by email as soon as your order is dispatched. [PLACEHOLDER: order tracking is not implemented on this demonstration site.]',
    ],
    category: 'ordering',
    displayOrder: 10,
  },
  {
    question: 'Can I change or cancel my order?',
    answer: [
      'Contact us as soon as possible and we will change or cancel it if it has not been picked yet. Once an order is with the carrier we cannot recall it, but you can return it once it arrives.',
      '[PLACEHOLDER: consumer cancellation rights differ by market — the UK and EU grant a statutory 14-day right to cancel. Your policy must not offer less than the law of any market you sell into.]',
    ],
    category: 'ordering',
    displayOrder: 20,
  },
  {
    question: 'How do you use my personal data?',
    answer: [
      'We use it to fulfil your order, answer your questions, and — only if you have opted in — to send you marketing. We do not sell personal data.',
      '[PLACEHOLDER] This is illustrative. A real privacy notice must be drafted by a qualified lawyer and must set out your lawful bases, retention periods, processors, and the rights available to the people whose data you hold.',
    ],
    category: 'account',
    displayOrder: 10,
  },
]

/** Testimonials. Every one is flagged as a placeholder — see the Testimonials collection. */
export const seedTestimonials = [
  {
    quote:
      'I bought the Ascent leggings for lifting and ended up wearing them for everything. Nine months in and the waistband still has not gone slack.',
    name: 'Sample Customer A',
    context: 'Illustrative placeholder — strength training',
  },
  {
    quote:
      'The size guide was the first one I have used that actually matched. I ordered a 3XL, it fit, and I did not have to send anything back.',
    name: 'Sample Customer B',
    context: 'Illustrative placeholder — everyday wear',
  },
  {
    quote:
      'Ran a half marathon in the Dartline shorts with zero chafing. That bonded liner is the whole difference.',
    name: 'Sample Customer C',
    context: 'Illustrative placeholder — distance running',
  },
  {
    quote:
      'The Field hoodie is the only oversized thing I own that does not make me look like I have borrowed it from someone taller.',
    name: 'Sample Customer D',
    context: 'Illustrative placeholder — everyday wear',
  },
  {
    quote:
      'I teach four classes a day. The Studio Wrap goes on between every one of them and it has not lost its shape.',
    name: 'Sample Customer E',
    context: 'Illustrative placeholder — yoga instruction',
  },
]

/** Journal categories. */
export const seedCategories = [
  { title: 'Training', slug: 'training', description: 'Programming, technique, and getting stronger without getting hurt.' },
  { title: 'Running', slug: 'running', description: 'Distance, pace, kit, and running through a British winter.' },
  { title: 'Yoga & Studio', slug: 'yoga-and-studio', description: 'Practice, mobility, and what actually helps.' },
  { title: 'Wellness', slug: 'wellness', description: 'Sleep, recovery, and the unglamorous things that work.' },
  { title: 'Product Education', slug: 'product-education', description: 'How our kit is made and how to make it last.' },
  { title: 'Materials', slug: 'materials', description: 'What our clothes are made from, and what we are still working on.' },
  { title: 'Community', slug: 'community', description: 'The people who move with us.' },
]

/**
 * Journal posts. Each carries its SEO strategy in the frontmatter fields so the
 * content plan and the content itself never drift apart.
 */
export const seedPosts: Array<{
  title: string
  slug: string
  category: string
  excerpt: string
  /**
   * A tighter title for the <title> tag, where a long editorial headline gets
   * truncated in results. Falls back to `title` when omitted.
   */
  seoTitle?: string
  focusKeyword: string
  secondaryKeywords: string[]
  intent: string
  body: Line[]
  readingMinutes: number
  relatedProducts: string[]
  cta: string
  imageBrief: string
  featured?: boolean
}> = [
  {
    title: 'How to stop your leggings rolling down',
    slug: 'how-to-stop-leggings-rolling-down',
    category: 'product-education',
    excerpt:
      'It is almost never the leggings. Here is what actually causes a waistband to roll, and the four things that fix it.',
    focusKeyword: 'leggings rolling down',
    secondaryKeywords: ['high waisted leggings that stay up', 'waistband rolls'],
    intent: 'Informational — problem-solving. High intent, converts well to a legging PDP.',
    readingMinutes: 5,
    featured: true,
    relatedProducts: ['ascent-legging'],
    cta: 'Shop high-waisted leggings',
    imageBrief: 'Close crop of a high waistband on a body mid-movement, hand adjusting it. Honest, unglamorous lighting.',
    body: [
      'A waistband that rolls is almost always a fit problem rather than a fabric problem — and it is a fit problem in a specific place.',
      { h2: 'What is actually happening' },
      'Leggings roll when the waistband sits somewhere the body changes shape sharply. If the band is above your narrowest point, every time you hinge forward the fabric has to travel over a widening curve, and the path of least resistance is downward.',
      { h2: 'Four things that fix it' },
      { ol: [
        'Get the rise right. A band that sits **at** your natural waist has somewhere to grip. One that sits above it does not.',
        'Check the band depth. Under about 8cm there is not enough surface area to distribute the load, and it will fold.',
        'Do not size down to compensate. A smaller band is under more tension, and tension is what makes it roll — this is the single most common mistake.',
        'Wash cold and never tumble dry. Heat destroys elastane recovery, which is the actual cause when a pair that used to stay up suddenly does not.',
      ] },
      { h2: 'When it is the leggings' },
      'If a pair rolls from the first wear at your correct size, the pattern is wrong for your proportions. That is worth returning — it will not break in.',
      'The Ascent has a 12cm bonded band at size M, graded across the range, and the knit density steps up through the waist so the band has something to sit against.',
    ],
  },
  {
    title: 'Your first 5k: an eight-week plan that does not assume you can already run',
    slug: 'first-5k-eight-week-plan',
    seoTitle: 'Your first 5k — an 8-week plan for total beginners',
    category: 'running',
    excerpt:
      'A walk-run progression built for someone starting from nothing, with the honest bits most plans leave out.',
    focusKeyword: 'first 5k training plan',
    secondaryKeywords: ['couch to 5k alternative', 'beginner running plan', 'how to start running'],
    intent: 'Informational — high volume, top of funnel. Builds topical authority for running.',
    readingMinutes: 9,
    relatedProducts: ['dartline-short', 'cadence-sock', 'vector-tee'],
    cta: 'Shop running kit',
    imageBrief: 'Beginner runner on a suburban pavement, unglamorous, real body type, early morning. Not a hero shot.',
    body: [
      'Most beginner running plans are written by people who have forgotten what it is like to not be able to run. This one is not.',
      { h2: 'The structure' },
      'Three sessions a week, never on consecutive days. Each session is a walk-run: you alternate a running interval with a walking one, and over eight weeks the running interval grows while the walking one shrinks.',
      { h2: 'The plan' },
      { ol: [
        'Weeks 1–2: 60 seconds running, 90 seconds walking, eight times. About 20 minutes.',
        'Weeks 3–4: 90 seconds running, 90 seconds walking, seven times.',
        'Weeks 5–6: three minutes running, 90 seconds walking, five times.',
        'Week 7: five minutes running, 90 seconds walking, four times.',
        'Week 8: run 20 minutes continuously, then build to 5k over the following fortnight.',
      ] },
      { h2: 'The honest bits' },
      'Weeks three and four are the hardest, not week eight. The novelty has gone and the distance is not yet impressive. Almost everyone who quits, quits here.',
      'You will be slower than you expect. Pace at this stage is irrelevant — the adaptation you are chasing is in your tendons and your aerobic system, and neither cares how fast you went.',
      { quote: 'If you can hold a conversation while running, you are going the right speed. If you cannot, you are going too fast — regardless of what the watch says.' },
      { h2: 'Kit that actually matters' },
      'Shoes and socks. Everything else is comfort. Blisters end more beginner running attempts than injury does, and a cushioned sock with a reinforced heel is the cheapest fix available.',
    ],
  },
  {
    title: 'What “squat-proof” actually means (and how to test it yourself)',
    slug: 'what-squat-proof-actually-means',
    seoTitle: 'What “squat-proof” means — and how to test it',
    category: 'product-education',
    excerpt:
      'There is no standard behind the term. Here is what we test, and the thirty-second test you can do in a changing room.',
    focusKeyword: 'squat proof leggings',
    secondaryKeywords: ['are leggings see through', 'opaque leggings test'],
    intent: 'Commercial investigation — shoppers comparing before buying.',
    readingMinutes: 6,
    relatedProducts: ['ascent-legging'],
    cta: 'Shop squat-tested leggings',
    imageBrief: 'Fabric stretched over a curved form under strong backlight, showing opacity. Technical, product-led.',
    body: [
      '“Squat-proof” is a marketing term with no standard behind it. Any brand can print it on anything.',
      { h2: 'What we mean by it' },
      'We stretch the fabric to 150% of its relaxed width — roughly what the seat of a legging experiences at the bottom of a squat — and photograph it over a contrasting surface under strong backlight. If the surface is visible, it fails.',
      'Critically, we do this at **every size in the range**. Fabric behaves differently at 4XL than at XS, because the same knit is under more extension. A brand that tests only on a sample size is not testing the thing that matters.',
      { h2: 'The changing-room test' },
      { ol: [
        'Put them on and squat down fully.',
        'Have someone photograph the back with a phone flash on. A flash is far more revealing than changing-room lighting.',
        'Look at the seat seam and the area directly below it — that is where the extension is highest.',
      ] },
      { h2: 'Why lighter fabrics are not automatically worse' },
      'Opacity comes from knit density and yarn choice, not weight alone. A well-engineered 240gsm can be more opaque than a poorly constructed 300gsm. Weight tells you about warmth and hand-feel, not about coverage.',
    ],
  },
  {
    title: 'Recycled polyester: what it does and does not solve',
    slug: 'recycled-polyester-what-it-solves',
    category: 'materials',
    excerpt:
      'An honest look at what recycled content actually achieves, including the parts the industry tends not to mention.',
    focusKeyword: 'recycled polyester activewear',
    secondaryKeywords: ['is recycled polyester sustainable', 'sustainable activewear materials'],
    intent: 'Informational — builds trust and supports the materials position.',
    readingMinutes: 7,
    relatedProducts: ['drift-jacket', 'field-hoodie'],
    cta: 'See our considered materials',
    imageBrief: 'Recycled yarn on cones in a mill, industrial setting, honest documentary style. Not idealised.',
    body: [
      'Recycled polyester is genuinely better than virgin polyester on some measures, and makes no difference at all on others. Both of those things are true at once, and most brands only mention the first.',
      { h2: 'What it does' },
      { ul: [
        'Uses substantially less energy to produce than virgin polyester',
        'Diverts material — usually PET bottles or post-industrial waste — from landfill or incineration',
        'Requires no new petroleum extraction for the fibre itself',
      ] },
      { h2: 'What it does not do' },
      { ul: [
        'It does not stop microfibre shedding. Recycled polyester sheds in the wash exactly as virgin polyester does.',
        'It does not make the garment recyclable. Once blended with elastane — which every stretch fabric is — it cannot practically be recycled again.',
        'It does not, on its own, make a product sustainable. That word is doing a lot of work that a single material substitution cannot support.',
      ] },
      { h2: 'What we do about the parts it does not solve' },
      'Honestly: not enough yet. We recommend a filter bag for washing synthetics, we design for durability so garments are replaced less often, and we are looking at mono-material construction for pieces that do not need stretch.',
      { quote: 'We would rather tell you where we have got to than tell you we have arrived.' },
      '[PLACEHOLDER] The recycled content figures on our product pages come from supplier declarations. We have not commissioned third-party verification and will not describe them as certified until we have.',
    ],
  },
  {
    title: 'The twenty minutes after training that everyone wastes',
    slug: 'twenty-minutes-after-training',
    category: 'wellness',
    excerpt:
      'Your body temperature drops faster than the weather does. What you do in the next twenty minutes matters more than any supplement.',
    focusKeyword: 'post workout recovery',
    secondaryKeywords: ['recovery routine', 'what to do after a workout', 'cooling down'],
    intent: 'Informational — supports the Recovery collection.',
    readingMinutes: 5,
    relatedProducts: ['anchor-hoodie', 'drift-jacket', 'loop-jogger'],
    cta: 'Shop recovery layers',
    imageBrief: 'Athlete sitting on a bench pulling on a hoodie, session finished, low warm light, steam or breath visible.',
    body: [
      'The window immediately after training is the one most people treat as admin — scrolling, packing up, standing around in damp kit.',
      { h2: 'Get warm before you get cold' },
      'Core temperature falls faster than you expect once you stop, and damp fabric accelerates it. Putting a dry layer on within a few minutes is more useful than any recovery product you can buy.',
      { h2: 'Move, briefly' },
      'Five minutes of easy movement clears metabolites faster than sitting still. It does not need to be a structured cool-down — walking to the changing room counts.',
      { h2: 'Eat something with protein in it' },
      'The evidence for a narrow "anabolic window" is much weaker than it was once presented as, but eating within an hour or two is straightforwardly sensible.',
      { h2: 'What does not matter as much as you think' },
      'Static stretching immediately after training has little evidence behind it for recovery. Ice baths blunt some training adaptations if used routinely. Neither is harmful; neither is the thing that is holding you back.',
    ],
  },
  {
    title: 'Why we grade every size instead of scaling one',
    slug: 'why-we-grade-every-size',
    category: 'product-education',
    excerpt:
      'The reason most extended sizing fits badly is that it is not designed — it is multiplied. Here is what we do instead.',
    focusKeyword: 'inclusive sizing activewear',
    secondaryKeywords: ['plus size activewear fit', 'extended size range'],
    intent: 'Brand — supports the inclusivity position and reduces returns.',
    readingMinutes: 6,
    relatedProducts: ['field-hoodie', 'ascent-legging'],
    cta: 'Shop XXS to 4XL',
    imageBrief: 'Three people of very different body types in the same garment, standing together, equal framing and lighting for each.',
    body: [
      'Most extended size ranges are made by taking a size 10 pattern and multiplying every measurement by a fixed percentage. It is fast, it is cheap, and it does not work.',
      { h2: 'Why multiplying fails' },
      'Bodies do not scale uniformly. Between a size 8 and a size 20, the waist-to-hip ratio changes, the rise needed changes, and the point at which a waistband sits comfortably moves. Multiply everything equally and you get a garment that is technically the right circumference and the wrong shape everywhere.',
      { h2: 'What we do' },
      { ul: [
        'Draft at two base sizes — one in the middle of the range and one at the upper end — rather than one.',
        'Change waistband depth and rise across the grade, not just circumference.',
        'Fit-test on real bodies at XS, M, XL, and 3XL rather than a single fit model.',
        'Squat-test opacity at every size, because fabric extension differs.',
      ] },
      { h2: 'Where we cannot do it' },
      'Some constructions genuinely will not grade across the whole range. The Halo Longline Bra starts at XS because below that the support structure does not work. We say so on the product page rather than quietly offering fewer sizes and hoping nobody notices.',
    ],
  },
  {
    title: 'Running through a British winter without hating it',
    slug: 'running-through-a-british-winter',
    category: 'running',
    excerpt:
      'Layering, visibility, and the specific decisions that make the difference between going out and not.',
    focusKeyword: 'winter running kit',
    secondaryKeywords: ['running in the cold', 'winter running layers', 'running in the dark'],
    intent: 'Seasonal informational — strong Q4 traffic, supports Running and Outdoor.',
    readingMinutes: 7,
    relatedProducts: ['kilter-tight', 'drift-jacket', 'vector-tee'],
    cta: 'Shop cold-weather running',
    imageBrief: 'Runner on a dark wet street under a streetlight, reflective detail catching the light, rain visible.',
    body: [
      'The hard part of winter running is not the running. It is the fifteen minutes before, when going outside is optional.',
      { h2: 'Dress for the mile you will be at, not the doorstep' },
      'You should be slightly cold when you step out. If you are comfortable standing still, you are overdressed and you will be soaked in sweat within ten minutes — which is how people get genuinely cold.',
      { h2: 'A layering system that works to about −2°C' },
      { ul: [
        'Base: a fitted technical top. Never cotton — it holds water against your skin.',
        'Legs: compression tights, or tights under a short if you want the option to strip down.',
        'Outer: a packable wind layer you can tie around your waist once you have warmed up.',
        'Extremities: gloves and a hat account for more comfort than any torso layer.',
      ] },
      { h2: 'Being seen' },
      'Reflective detail on your torso is nearly useless to a driver. Reflective detail on your **ankles and wrists** moves, and movement is what a human brain registers as a person rather than a road sign. That is why our reflective placement is at the calf and hem.',
      { h2: 'The doorstep problem' },
      'Lay your kit out the night before. It sounds trivial. It is the single highest-return habit for winter consistency, because it removes the decision at the moment you are least able to make it.',
    ],
  },
  {
    title: 'How to make activewear last four years instead of one',
    slug: 'make-activewear-last',
    category: 'product-education',
    excerpt:
      'Six habits that genuinely extend the life of technical kit — and the two things quietly destroying yours.',
    focusKeyword: 'how to wash activewear',
    secondaryKeywords: ['how to care for leggings', 'stop activewear pilling', 'wash gym clothes'],
    intent: 'Informational — supports the durability position and the materials page.',
    readingMinutes: 6,
    relatedProducts: ['ascent-legging', 'anchor-hoodie'],
    cta: 'Shop pieces built to last',
    imageBrief: 'Well-worn but well-kept garment folded on a shelf beside a washing machine. Domestic, real, slightly imperfect.',
    body: [
      'The most environmentally significant decision about a garment is how long you keep it. Everything else is a rounding error by comparison.',
      { h2: 'The two things destroying your kit' },
      { ol: [
        '**Fabric softener.** It works by coating fibres in a waxy residue. On a technical fabric this destroys wicking permanently — and it is not recoverable.',
        '**Heat.** Tumble drying is what kills elastane recovery. A pair of leggings that "went baggy" was almost always tumble dried.',
      ] },
      { h2: 'Six habits that work' },
      { ul: [
        'Wash cold, on a gentle cycle.',
        'Turn fleece and dark colours inside out.',
        'Wash technical fabrics with like fabrics — never with towels or denim.',
        'Close every zip before washing, so it cannot catch on anything.',
        'Hang to dry, out of direct sunlight.',
        'Do not wash after every single wear unless it needs it. Airing is often enough, and every wash is abrasion.',
      ] },
      { h2: 'When to repair rather than replace' },
      'A failed seam, a broken drawcord, or a split zip are all repairable and none of them means the garment is finished. A local alterations service will usually fix a seam for a few pounds.',
    ],
  },
  {
    title: 'Strength training for runners: the minimum effective dose',
    slug: 'strength-training-for-runners',
    category: 'training',
    excerpt:
      'Two sessions a week, six movements, and the injury reduction is well evidenced. Here is the actual programme.',
    focusKeyword: 'strength training for runners',
    secondaryKeywords: ['running injury prevention', 'gym work for runners'],
    intent: 'Informational — bridges the Running and Training collections.',
    readingMinutes: 8,
    relatedProducts: ['vector-tee', 'meridian-short', 'kilter-tight'],
    cta: 'Shop training kit',
    imageBrief: 'Runner doing a single-leg Romanian deadlift in a gym, technical and unglamorous, side-on.',
    body: [
      'Runners avoid the gym because they think it will make them heavy and slow. The evidence points the other way: strength work improves running economy and substantially reduces injury rates.',
      { h2: 'Two sessions, six movements' },
      { ul: [
        'Squat or split squat — quadriceps and knee stability',
        'Romanian deadlift — hamstrings and posterior chain',
        'Single-leg calf raise — the single highest-return movement for a runner',
        'Step-up — unilateral strength and hip control',
        'Hip thrust or glute bridge — hip extension power',
        'Plank or dead bug — trunk stiffness under load',
      ] },
      { h2: 'How heavy' },
      'Heavy enough that the last two repetitions are genuinely hard. Three sets of six to eight. High-repetition light work does not produce the adaptation you are after, and it is why "runner\'s core routines" tend not to move the needle.',
      { h2: 'When to do it' },
      'On easy running days, after the run, or on a separate day entirely. Never the day before a hard session — you want to be fresh for the running, which is still the point.',
      { h2: 'What to expect' },
      'Nothing for about four weeks, then noticeably more stable in the last third of long runs. The injury benefit is invisible by definition: it is the injury you did not get.',
    ],
  },
  {
    title: 'Sports bra support levels, explained properly',
    slug: 'sports-bra-support-levels-explained',
    category: 'product-education',
    excerpt:
      'Low, medium, and high are not regulated terms. Here is what they should mean, and how to work out what you need.',
    focusKeyword: 'sports bra support levels',
    secondaryKeywords: ['what sports bra do I need', 'high impact sports bra', 'sports bra fitting'],
    intent: 'Commercial investigation — directly supports two bra PDPs.',
    readingMinutes: 6,
    relatedProducts: ['baseline-bra', 'halo-bra'],
    cta: 'Shop sports bras',
    imageBrief: 'Two sports bras side by side on a flat surface, showing the difference in band width and strap construction.',
    body: [
      'There is no standard behind "medium support". Two brands can label very different garments the same way, which is why buying a bra online is harder than it should be.',
      { h2: 'What the levels should mean' },
      { ul: [
        '**Low** — walking, stretching, gentle studio work. Comfort-led, minimal structure.',
        '**Medium** — lifting, yoga, pilates, cycling. Some vertical control, wide underband, no wire.',
        '**High** — running, HIIT, court sports. Genuine vertical and lateral control, wider band, structured straps.',
      ] },
      { h2: 'Work out what you need by movement, not by size' },
      'Support requirement is driven by the impact of the activity more than by cup size. Someone with a smaller bust running will need more support than someone with a larger bust doing floor yoga.',
      { h2: 'How to check the fit' },
      { ol: [
        'The band should be snug enough that you can fit two fingers under it and no more.',
        'The band does the work, not the straps. If you are tightening straps to get support, the band is too big.',
        'Jump. If there is significant vertical movement, go up a support level rather than down a size.',
      ] },
      { h2: 'Our two' },
      'The **Baseline Rib** is medium — lifting, studio, everyday. The **Halo Longline** is high — running and impact. If you are doing both, most people are better served by owning both than by compromising on one.',
    ],
  },
]

export type FormFieldType =
  | 'text' | 'email' | 'tel' | 'textarea' | 'number' | 'select' | 'radio'
  | 'checkbox' | 'date' | 'file' | 'country' | 'message'

export type FormType =
  | 'contact' | 'newsletter' | 'productQuestion' | 'wholesale' | 'ambassador'
  | 'instructor' | 'press' | 'support' | 'returns' | 'restock'

export type SeedForm = {
  key: string
  title: string
  formType: FormType
  submitLabel: string
  intro?: string
  successMessage: string
  fields: Array<{
    name: string
    label: string
    type: FormFieldType
    required: boolean
    width: 'full' | 'half'
    helpText?: string
    options?: Array<{ label: string; value: string }>
  }>
}

/** Forms. */
export const seedForms: SeedForm[] = [
  {
    key: 'newsletter',
    title: 'Newsletter signup',
    formType: 'newsletter',
    submitLabel: 'Sign up',
    fields: [
      { name: 'email', label: 'Email address', type: 'email', required: true, width: 'full' },
    ],
    successMessage: 'You’re on the list. Your discount code is on its way.',
  },
  {
    key: 'contact',
    title: 'Contact us',
    formType: 'contact',
    submitLabel: 'Send message',
    intro: 'We reply to everything within two working days.',
    fields: [
      { name: 'name', label: 'Your name', type: 'text', required: true, width: 'half' },
      { name: 'email', label: 'Email address', type: 'email', required: true, width: 'half' },
      { name: 'order_number', label: 'Order number', type: 'text', required: false, width: 'half', helpText: 'If your question is about an order.' },
      {
        name: 'topic',
        label: 'What is it about?',
        type: 'select',
        required: true,
        width: 'half',
        options: [
          { label: 'An order', value: 'order' },
          { label: 'Sizing or fit', value: 'sizing' },
          { label: 'A return or exchange', value: 'returns' },
          { label: 'Materials and sourcing', value: 'materials' },
          { label: 'Something else', value: 'other' },
        ],
      },
      { name: 'message', label: 'Your message', type: 'textarea', required: true, width: 'full' },
    ],
    successMessage: 'Thanks — we’ve got it. We reply to everything within two working days.',
  },
  {
    key: 'ambassador',
    title: 'Ambassador application',
    formType: 'ambassador',
    submitLabel: 'Apply',
    intro:
      'We work with people who genuinely move — not follower counts. Tell us what you do and why it matters to you.',
    fields: [
      { name: 'name', label: 'Your name', type: 'text', required: true, width: 'half' },
      { name: 'email', label: 'Email address', type: 'email', required: true, width: 'half' },
      { name: 'location', label: 'Where are you based?', type: 'text', required: true, width: 'half' },
      {
        name: 'discipline',
        label: 'Your discipline',
        type: 'select',
        required: true,
        width: 'half',
        options: [
          { label: 'Running', value: 'running' },
          { label: 'Strength training', value: 'strength' },
          { label: 'Yoga', value: 'yoga' },
          { label: 'Pilates', value: 'pilates' },
          { label: 'Multi-discipline', value: 'multi' },
          { label: 'Something else', value: 'other' },
        ],
      },
      { name: 'social', label: 'Where can we find you?', type: 'text', required: false, width: 'full', helpText: 'A social profile, a club page, or anything else. Not required.' },
      { name: 'about', label: 'Tell us about what you do', type: 'textarea', required: true, width: 'full' },
      { name: 'consent', label: 'I am happy for KINETA to contact me about this application', type: 'checkbox', required: true, width: 'full' },
    ],
    successMessage: 'Thanks for applying. We read every one of these and will be in touch either way.',
  },
  {
    key: 'wholesale',
    title: 'Wholesale enquiry',
    formType: 'wholesale',
    submitLabel: 'Send enquiry',
    fields: [
      { name: 'name', label: 'Your name', type: 'text', required: true, width: 'half' },
      { name: 'email', label: 'Email address', type: 'email', required: true, width: 'half' },
      { name: 'company', label: 'Company', type: 'text', required: true, width: 'half' },
      { name: 'country', label: 'Country', type: 'country', required: true, width: 'half' },
      { name: 'website', label: 'Website', type: 'text', required: false, width: 'full' },
      { name: 'message', label: 'Tell us about your business', type: 'textarea', required: true, width: 'full' },
    ],
    successMessage: 'Thanks — our wholesale team will be in touch within five working days.',
  },
  {
    key: 'restock',
    title: 'Restock notification',
    formType: 'restock',
    submitLabel: 'Notify me',
    intro: 'We will email you once, when this size is back. Nothing else.',
    fields: [
      { name: 'email', label: 'Email address', type: 'email', required: true, width: 'full' },
      { name: 'product', label: 'Product', type: 'text', required: true, width: 'half' },
      { name: 'size', label: 'Size', type: 'text', required: true, width: 'half' },
    ],
    successMessage: 'Done. We’ll email you the moment it lands.',
  },
]

export const richAnswer = (lines: Line[]) => rich(lines)
