import type { Payload } from 'payload'
import { rich, type Line } from './lexical'

/**
 * Seeds the page set, the globals, and the navigation.
 *
 * Split from `index.ts` because everything here depends on IDs created there —
 * pages reference products and collections, and navigation references pages.
 */

type Ids = Record<string, number>

type Context = {
  media: Ids
  productIds: Ids
  collectionIds: Ids
  formIds: Ids
}

const log = (message: string) => process.stdout.write(`  ${message}\n`)

/** The collections a CMS link may point at, matching `linkField`. */
type LinkTarget = 'pages' | 'products' | 'collections' | 'posts'

const ref = (relationTo: LinkTarget, value: number) => ({
  type: 'reference' as const,
  reference: { relationTo, value },
})

const button = (
  label: string,
  relationTo: LinkTarget,
  value: number,
  appearance: 'primary' | 'secondary' | 'outline' | 'link' = 'primary',
) => ({
  link: { ...ref(relationTo, value), label, appearance, size: 'md' },
})

const customButton = (
  label: string,
  url: string,
  appearance: 'primary' | 'secondary' | 'outline' | 'link' = 'primary',
) => ({
  link: { type: 'custom' as const, url, label, appearance, size: 'md' },
})

const navLink = (label: string, relationTo: LinkTarget, value: number) => ({
  link: { ...ref(relationTo, value), label },
})

const navCustom = (label: string, url: string) => ({
  link: { type: 'custom' as const, url, label },
})

// ------------------------------------------------------------------ pages

export const seedPagesAndGlobals = async (payload: Payload, ctx: Context) => {
  const { media, productIds, collectionIds, formIds } = ctx

  const exists = async (slug: string) => {
    const result = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      limit: 1,
      overrideAccess: true,
    })
    return result.docs[0]?.id ?? null
  }

  const pageIds: Ids = {}

  const createPage = async (data: Record<string, unknown>) => {
    const slug = data.slug as string
    const existing = await exists(slug)
    if (existing) {
      pageIds[slug] = existing
      return existing
    }
    const doc = await payload.create({
      collection: 'pages',
      data: { ...data, _status: 'published', publishedAt: new Date().toISOString() } as never,
      overrideAccess: true,
    })
    pageIds[slug] = doc.id as number
    return doc.id
  }

  // ---------------------------------------------------------------- HOME
  log('Building the home page…')

  await createPage({
    title: 'Home',
    slug: 'home',
    pageType: 'home',
    showBreadcrumbs: false,
    layout: [
      {
        blockType: 'hero',
        eyebrow: 'Autumn — now in',
        heading: 'Built for the way you actually move.',
        isPageTitle: true,
        subheading:
          'Performance fabrics, an honest fit, and an XXS–4XL range where every size is drafted rather than scaled.',
        image: media['home-hero'],
        mobileImage: media['home-hero-mobile'],
        height: 'large',
        contentPosition: 'bottom-left',
        overlay: 'gradient',
        priority: true,
        links: [
          button('Shop new arrivals', 'collections', collectionIds['new-arrivals']),
          button('Shop women', 'collections', collectionIds.womens, 'outline'),
        ],
      },
      {
        blockType: 'benefits',
        heading: 'What you get, every time',
        headingLevel: 'h2',
        layout: 'row',
        benefits: [
          { icon: 'squatproof', title: 'Squat tested', description: 'Opacity checked at every size in the range, not just on a fit model.' },
          { icon: 'inclusive', title: 'XXS – 4XL', description: 'Each size drafted and fit-tested, never scaled up from one pattern.' },
          { icon: 'stretch', title: 'Four-way stretch', description: 'Moves in every direction and recovers its shape.' },
          { icon: 'recycled', title: 'Considered materials', description: 'Recycled and organic fibres, with the exact percentages stated.' },
          { icon: 'durable', title: 'Built to last', description: 'Bar-tacked stress points and reinforced seams as standard.' },
        ],
        appearance: { background: 'ink', paddingTop: 'sm', paddingBottom: 'sm', width: 'wide' },
      },
      {
        blockType: 'collGrid',
        eyebrow: 'Collections',
        heading: 'Start here',
        headingLevel: 'h2',
        columns: '4',
        aspectRatio: 'portrait',
        collections: [
          collectionIds['new-arrivals'],
          collectionIds.training,
          collectionIds.running,
          collectionIds['everyday-essentials'],
        ],
        appearance: { paddingTop: 'lg', paddingBottom: 'md', width: 'wide' },
      },
      {
        blockType: 'products',
        eyebrow: 'Best sellers',
        heading: 'The ones people come back for',
        headingLevel: 'h2',
        source: 'manual',
        columns: '4',
        showPrice: true,
        showColourSwatches: true,
        products: [
          productIds['ascent-legging'],
          productIds['vector-tee'],
          productIds['field-hoodie'],
          productIds['baseline-bra'],
          productIds['meridian-short'],
          productIds['anchor-hoodie'],
          productIds['dartline-short'],
          productIds['loop-jogger'],
        ],
        cta: [button('Shop best sellers', 'collections', collectionIds['best-sellers'], 'outline')],
        appearance: { paddingTop: 'lg', paddingBottom: 'lg', width: 'wide' },
      },
      {
        blockType: 'tiles',
        eyebrow: 'Shop by activity',
        heading: 'What are you training for?',
        headingLevel: 'h2',
        layout: 'grid',
        tiles: [
          { title: 'Running', caption: 'Light, fast, no chafing', image: media['activity-running'], ...navLink('Running', 'collections', collectionIds.running) },
          { title: 'Training', caption: 'Opaque under load', image: media['activity-training'], ...navLink('Training', 'collections', collectionIds.training) },
          { title: 'Yoga', caption: 'Stays put through inversions', image: media['activity-yoga'], ...navLink('Yoga', 'collections', collectionIds['yoga-studio']) },
          { title: 'Studio', caption: 'Soft, quiet, considered', image: media['activity-studio'], ...navLink('Studio', 'collections', collectionIds['yoga-studio']) },
          { title: 'Recovery', caption: 'For when you stop', image: media['activity-recovery'], ...navLink('Recovery', 'collections', collectionIds.recovery) },
          { title: 'Everyday', caption: 'The rest of the day', image: media['activity-everyday'], ...navLink('Everyday', 'collections', collectionIds['everyday-essentials']) },
        ],
        appearance: { background: 'chalk', paddingTop: 'lg', paddingBottom: 'lg', width: 'wide' },
      },
      {
        blockType: 'promo',
        heading: 'The Autumn Layers edit',
        body: 'Heavyweight fleece, packable insulation, and the pieces that make training outside in October a decision rather than a debate.',
        image: media['campaign-hero'],
        layout: 'overlay',
        disclaimer:
          '[PLACEHOLDER] Campaign terms require legal review before publication. Any stated discount, end date, or exclusion must match the actual offer.',
        links: [customButton('Shop the edit', '/collections/recovery')],
        appearance: { paddingTop: 'none', paddingBottom: 'none', width: 'full' },
      },
      {
        blockType: 'story',
        eyebrow: 'Why we exist',
        heading: 'We got tired of clothes that fit the photograph and not the person.',
        body: rich([
          'KINETA started with a specific frustration: activewear that looked right on a size 8 sample and fell apart across the rest of the range. Waistbands that rolled. Leggings that went sheer at 3XL because nobody had checked. Sizes offered but never actually designed.',
          'So we build the other way round. Every pattern is drafted at more than one base size and graded properly. Every fabric is opacity-tested at the top of the range as well as the bottom. And when something will not work across the whole range, we say so on the product page rather than quietly leaving sizes out.',
          'That is the whole idea. Kit that behaves the same for everyone wearing it.',
        ]),
        images: [{ image: media['story-1'] }, { image: media['story-2'] }, { image: media['story-3'] }],
        signature: '— The KINETA team',
        links: [customButton('Read our story', '/about', 'outline')],
        appearance: { paddingTop: 'lg', paddingBottom: 'lg', width: 'contained' },
      },
      {
        blockType: 'impact',
        eyebrow: 'Materials',
        heading: 'What we can honestly claim',
        headingLevel: 'h2',
        body: rich([
          'We are not going to tell you our clothes are sustainable. Making a garment has a cost, and no amount of recycled content changes that. What we can tell you is exactly what each piece is made from, and where we have made progress.',
        ]),
        commitments: [
          { title: 'Recycled fibres', description: 'Recycled polyester and nylon across our technical range, with the exact percentage stated on every product page.', status: 'ongoing', metric: 'Up to 100%' },
          { title: 'Organic cotton', description: 'Organic cotton in all fleece and terry pieces.', status: 'ongoing', metric: '78–82%' },
          { title: 'Supplier transparency', description: 'Publishing our full supplier list, with country and facility. Not there yet.', status: 'goal' },
          { title: 'Reduced packaging', description: 'Moving to recycled-content mailers and removing polybags where the garment allows it.', status: 'inProgress' },
        ],
        verificationNotice:
          '[PLACEHOLDER] All material and packaging figures on this site are illustrative and come from supplier declarations that have not been independently verified. They must be substantiated with documentation and reviewed against the CMA Green Claims Code (or the equivalent in your market) before publication.',
        links: [customButton('Our materials', '/our-materials', 'outline')],
        appearance: { background: 'moss', paddingTop: 'lg', paddingBottom: 'lg', width: 'contained' },
      },
      {
        blockType: 'quotes',
        eyebrow: 'From the community',
        heading: 'What people tell us',
        headingLevel: 'h2',
        source: 'auto',
        limit: 3,
        layout: 'grid',
        appearance: { paddingTop: 'lg', paddingBottom: 'md', width: 'contained' },
      },
      {
        blockType: 'ugc',
        eyebrow: 'Tag us',
        heading: 'Moving with KINETA',
        headingLevel: 'h2',
        hashtag: '#MoveWithKineta',
        items: [1, 2, 3, 4, 5, 6].map((n) => ({
          image: media[`ugc-${n}`],
          handle: `@placeholder_${n}`,
          permissionOnFile: false,
        })),
        sourceNote:
          '[PLACEHOLDER] These are generated placeholders. Never repost a customer photo without written permission — doing so is a copyright infringement.',
        cta: [customButton('See the community', '/journal/category/community', 'outline')],
        appearance: { paddingTop: 'md', paddingBottom: 'lg', width: 'wide', align: 'center' },
      },
      {
        blockType: 'journal',
        eyebrow: 'The Journal',
        heading: 'Worth reading',
        headingLevel: 'h2',
        source: 'auto',
        limit: 3,
        cta: [customButton('All articles', '/journal', 'outline')],
        appearance: { background: 'chalk', paddingTop: 'lg', paddingBottom: 'lg', width: 'wide' },
      },
      {
        blockType: 'signup',
        heading: 'Get 10% off your first order',
        incentive: '10% off, plus first access to new releases',
        body: 'Occasional emails — new pieces, restocks, and training notes worth your time. No daily sale spam.',
        form: formIds.newsletter,
        layout: 'inline',
        consentText:
          'By subscribing you agree to receive marketing emails from KINETA. Unsubscribe at any time. [PLACEHOLDER: wording requires legal review for your markets.]',
        appearance: { background: 'ink', paddingTop: 'lg', paddingBottom: 'lg', width: 'contained' },
      },
      {
        blockType: 'cta',
        heading: 'Find your size, first time.',
        body: 'Our size guides use body measurements and honest fit notes, so you order once.',
        links: [
          customButton('Size & fit guide', '/size-and-fit-guide'),
          customButton('Shop all', '/shop-all', 'outline'),
        ],
        appearance: { paddingTop: 'lg', paddingBottom: 'lg', width: 'contained' },
      },
    ],
    seo: {
      title: 'KINETA — Activewear built to move with you',
      description:
        'Performance activewear for training, running, yoga, and everyday movement. Squat-tested leggings, considered fabrics, and an XXS–4XL range where every size is properly drafted.',
      focusKeyword: 'activewear',
      secondaryKeywords: ['workout clothes', 'gym wear', 'athleisure', 'performance leggings'],
      ogImage: media['og-default'],
    },
  })

  // ------------------------------------------------------------- ABOUT
  log('Building content pages…')

  await createPage({
    title: 'About KINETA',
    slug: 'about',
    layout: [
      {
        blockType: 'split',
        eyebrow: 'About',
        heading: 'Clothes that behave the same for everyone wearing them.',
        isPageTitle: true,
        body: rich([
          'KINETA is a fictional brand created as a demonstration of a complete, production-ready storefront and content management system. Everything on this site — products, prices, people, and claims — is illustrative.',
          'The brand concept below is written as a real brand would write it, because the point of the exercise is to show what launch-ready content looks like.',
        ]),
        image: media['about-hero'],
        imageSide: 'right',
        imageRatio: 'landscape',
        appearance: { paddingTop: 'lg', paddingBottom: 'md' },
      },
      {
        blockType: 'text',
        content: rich([
          { h2: 'Where it started' },
          'Every founder story in this industry sounds the same, so here is the specific version. We kept buying activewear that worked at one size and failed at another — waistbands that rolled on longer torsos, leggings that went sheer above a 2XL, and "extended" ranges that were plainly a single pattern multiplied.',
          'That is a design decision, not a manufacturing limitation. It happens because grading properly costs more and nobody checks.',
          { h2: 'How we work' },
          { ul: [
            'Draft at more than one base size, then grade — never scale a single pattern.',
            'Fit-test on real bodies across the range, not on one fit model.',
            'Opacity-test at the top of the size range as well as the bottom.',
            'Say so on the product page when a style genuinely cannot be graded across the whole range.',
          ] },
          { h2: 'What we will not do' },
          'We will not claim a garment is sustainable. We will not print a percentage we cannot evidence. We will not photograph one body type and call the range inclusive.',
          { quote: 'Move with intent.' },
          { h2: 'About this demonstration site' },
          '[PLACEHOLDER] KINETA is not a real company. There is no registered business, no trading address, no stock, and no orders can be placed. Product names, fabric names, testimonials, ambassador profiles, material claims, and policy pages are all illustrative placeholders created for this build and must be replaced and verified before any real trading.',
        ]),
        appearance: { width: 'narrow', paddingTop: 'md', paddingBottom: 'lg' },
      },
      {
        blockType: 'stats',
        heading: 'The brand in numbers',
        headingLevel: 'h2',
        stats: [
          { value: 'XXS–4XL', label: 'Size range', footnote: 'Every size drafted and fit-tested' },
          { value: '15', label: 'Products at launch', footnote: 'Small range, deliberately' },
          { value: '4', label: 'Base patterns', footnote: 'Rather than one, scaled' },
        ],
        appearance: { background: 'chalk', paddingTop: 'md', paddingBottom: 'md', width: 'contained' },
      },
      {
        blockType: 'people',
        eyebrow: 'The people',
        heading: 'Who we work with',
        headingLevel: 'h2',
        kind: 'ambassador',
        columns: '3',
        people: [
          { name: 'Placeholder Profile A', role: 'Running coach', location: 'Manchester', image: media['person-1'], quote: 'Illustrative quote — this profile is a placeholder and does not represent a real person.', bio: 'Placeholder biography. Replace with a real, consented profile before publication.', isFictional: true },
          { name: 'Placeholder Profile B', role: 'Strength coach', location: 'Glasgow', image: media['person-2'], quote: 'Illustrative quote — this profile is a placeholder.', bio: 'Placeholder biography.', isFictional: true },
          { name: 'Placeholder Profile C', role: 'Yoga teacher', location: 'Bristol', image: media['person-3'], quote: 'Illustrative quote — this profile is a placeholder.', bio: 'Placeholder biography.', isFictional: true },
        ],
        appearance: { paddingTop: 'lg', paddingBottom: 'lg', width: 'contained' },
      },
      {
        blockType: 'form',
        eyebrow: 'Join us',
        heading: 'Become an ambassador',
        headingLevel: 'h2',
        intro: 'We work with people who genuinely move — not follower counts.',
        form: formIds.ambassador,
        appearance: { background: 'chalk', paddingTop: 'lg', paddingBottom: 'lg', width: 'contained' },
      },
    ],
    seo: {
      title: 'About KINETA — how and why we make activewear',
      description:
        'Why KINETA exists, how we grade every size rather than scaling one pattern, and what we will and will not claim about our materials.',
      focusKeyword: 'about kineta',
    },
  })

  // ---------------------------------------------------------- MATERIALS
  await createPage({
    title: 'Our Materials',
    slug: 'our-materials',
    layout: [
      {
        blockType: 'hero',
        eyebrow: 'Materials',
        heading: 'Four fabrics, and what each one is for.',
        isPageTitle: true,
        subheading: 'We use a small number of fabrics deliberately. Fewer materials, better understood.',
        image: media['materials-hero'],
        height: 'medium',
        contentPosition: 'bottom-left',
        priority: true,
        links: [customButton('Shop all', '/shop-all')],
      },
      {
        blockType: 'tech',
        eyebrow: 'Our fabrics',
        heading: 'Named, because you should be able to compare them',
        headingLevel: 'h2',
        intro:
          'Each of our fabrics has a name so you can tell them apart between products. The names are ours; the fibre content is stated in full on every product page.',
        technologies: [
          {
            name: 'AIRGRID™ seamless knit',
            tagline: 'Structure without seams',
            description:
              'A circular-knitted fabric with variable density built into the structure — heavier through areas that need opacity, more open where you need airflow. Because the density is knitted in rather than applied as a coating, it does not wash out.',
            image: media['story-2'],
            specs: [
              { label: 'Weight', value: '240–260gsm' },
              { label: 'Stretch', value: 'Four-way' },
              { label: 'Recycled content', value: 'Up to 72%' },
              { label: 'Used in', value: 'Leggings, bras' },
            ],
          },
          {
            name: 'DRYSHIFT™',
            tagline: 'Moves moisture, dries fast',
            description:
              'Our technical family — an open mesh knit for tops, a ripstop weave for shorts and shells, and a power knit for compression. All three prioritise moving moisture outward rather than holding it against skin.',
            image: media['materials-hero'],
            specs: [
              { label: 'Weight', value: '110–280gsm' },
              { label: 'Finish', value: 'Anti-odour' },
              { label: 'Recycled content', value: 'Up to 100%' },
              { label: 'Used in', value: 'Tees, shorts, tights, shells' },
            ],
          },
          {
            name: 'SLOWLOOP™',
            tagline: 'Fleece worth keeping',
            description:
              'Loopback terry and brushed fleece in organic cotton. Heavier than most, because weight is what stops a fleece looking tired after a season. Brushed on the inside face only, so the outside stays flat and resists pilling.',
            image: media['story-3'],
            specs: [
              { label: 'Weight', value: '340–440gsm' },
              { label: 'Cotton', value: 'Organic, 78–82%' },
              { label: 'Used in', value: 'Hoodies, joggers' },
            ],
          },
          {
            name: 'FEATHERLINE™',
            tagline: 'Light, soft, breathable',
            description:
              'A Lyocell and Modal blend for pieces where hand-feel matters more than compression. Lyocell manages moisture better than cotton and softens with washing rather than degrading.',
            image: media['story-1'],
            specs: [
              { label: 'Weight', value: '160–180gsm' },
              { label: 'Fibre', value: 'TENCEL™ Lyocell / Modal' },
              { label: 'Used in', value: 'Tanks, wrap tops' },
            ],
          },
        ],
        appearance: { paddingTop: 'lg', paddingBottom: 'lg', width: 'contained' },
      },
      {
        blockType: 'faq',
        heading: 'Common questions about materials',
        headingLevel: 'h2',
        source: 'category',
        category: 'materials',
        emitSchema: true,
        appearance: { background: 'chalk', paddingTop: 'lg', paddingBottom: 'lg', width: 'contained' },
      },
    ],
    seo: {
      title: 'Our Materials — the four fabrics we use and why',
      description:
        'AIRGRID, DRYSHIFT, SLOWLOOP, and FEATHERLINE: what each fabric does, its weight and recycled content, and which products use it.',
      focusKeyword: 'activewear fabrics',
    },
  })

  // ----------------------------------------------------- SUSTAINABILITY
  await createPage({
    title: 'Responsibility',
    slug: 'sustainability',
    layout: [
      {
        blockType: 'split',
        eyebrow: 'Responsibility',
        heading: 'What we have done, and what we have not.',
        isPageTitle: true,
        body: rich([
          'Making clothes has an environmental cost. Nothing on this page changes that. What follows is a specific account of where we have made progress and where we have not — written so you can check it.',
        ]),
        image: media['sustainability-hero'],
        imageSide: 'left',
        imageRatio: 'landscape',
        appearance: { paddingTop: 'lg', paddingBottom: 'md' },
      },
      {
        blockType: 'impact',
        heading: 'Our commitments',
        headingLevel: 'h2',
        body: rich([
          'Each commitment below is labelled with its actual status. A goal is labelled as a goal. We would rather publish an unfinished list than a flattering one.',
        ]),
        commitments: [
          { title: 'Recycled synthetics', description: 'Recycled polyester and nylon across the technical range, with the percentage stated per product.', status: 'ongoing', metric: 'Up to 100%' },
          { title: 'Organic cotton', description: 'Organic cotton in every fleece and terry piece we make.', status: 'ongoing', metric: '78–82%' },
          { title: 'Undyed colourways', description: 'Our Oat colourway skips the dye process entirely, which is the single largest water saving available to us.', status: 'ongoing' },
          { title: 'Supplier transparency', description: 'Publish the full supplier list with facility names and countries.', status: 'goal' },
          { title: 'Packaging', description: 'Move to recycled-content mailers and remove polybags where the garment allows.', status: 'inProgress' },
          { title: 'Repair service', description: 'Offer a repair route for seams, zips, and drawcords so a fault does not end a garment.', status: 'goal' },
        ],
        verificationNotice:
          '[PLACEHOLDER] Every figure on this page is illustrative. Recycled content percentages come from supplier declarations and have not been independently verified. Before publishing anything resembling this page, each claim must be substantiated with documentation and reviewed against the CMA Green Claims Code in the UK, the EU Green Claims Directive, or the FTC Green Guides in the US, as applicable.',
        appearance: { background: 'moss', paddingTop: 'lg', paddingBottom: 'lg', width: 'contained' },
      },
      {
        blockType: 'text',
        content: rich([
          { h2: 'The words we avoid, and why' },
          'Terms like carbon neutral, zero impact, eco-friendly, and 100% sustainable are either unverifiable or actively misleading. Several are now restricted by regulators. We do not use them.',
          { h2: 'What actually helps' },
          'The most environmentally significant thing about any garment is how long it stays in use. A piece worn for four years instead of one is a roughly 75% reduction in its per-wear footprint — a bigger effect than any material substitution available to us.',
          'That is why durability is a design constraint here rather than a marketing line, and why our care guidance is specific.',
          { h2: 'Microfibres' },
          'Synthetic fabrics shed microfibres in the wash, and recycled synthetics shed exactly as much as virgin ones. We have not solved this. A washing filter bag genuinely reduces it, and we would rather tell you that than pretend the problem does not apply to us.',
        ]),
        appearance: { width: 'narrow', paddingTop: 'lg', paddingBottom: 'lg' },
      },
    ],
    seo: {
      title: 'Responsibility — our material commitments, stated honestly',
      description:
        'What KINETA has achieved on materials and packaging, what is still a goal, and the environmental claims we deliberately avoid making.',
      focusKeyword: 'sustainable activewear brand',
    },
  })

  // -------------------------------------------------------- SIZE & FIT
  await createPage({
    title: 'Size & Fit Guide',
    slug: 'size-and-fit-guide',
    layout: [
      {
        blockType: 'text',
        content: rich([
          { h2: 'How to measure' },
          'Measure over underwear, with the tape snug but not tight, and keep it level all the way round. If you can, get someone else to do it — self-measuring the hip is unreliable.',
          'Our size guides give **body** measurements, not garment measurements. Find your body measurement, and the guide tells you which size to order.',
        ]),
        appearance: { width: 'narrow', paddingTop: 'lg', paddingBottom: 'sm' },
      },
      {
        blockType: 'fitGuide',
        eyebrow: 'Fits',
        heading: 'Our five fits',
        headingLevel: 'h2',
        intro: 'Every product page names its fit. Here is what each one means.',
        fits: [
          { name: 'Compressive', description: 'Firm, supportive, and held close to the body. Recovers its shape rather than stretching out.', bestFor: 'Lifting, running, anything where you want no movement.', image: media['activity-training'] },
          { name: 'Second skin', description: 'Close-fitting but not compressive. You feel it, but it is not holding you.', bestFor: 'Yoga, studio work, layering.', image: media['activity-yoga'] },
          { name: 'Regular', description: 'Our standard fit. Roughly 10cm of ease through the chest or hip.', bestFor: 'Most training, most days.', image: media['activity-everyday'] },
          { name: 'Relaxed', description: 'Loose through the body with a defined shoulder. Room to move without excess fabric.', bestFor: 'Recovery, everyday wear.', image: media['activity-recovery'] },
          { name: 'Oversized', description: 'Dropped shoulder, wide body, low hem. Deliberately large.', bestFor: 'Layering over everything.', image: media['activity-studio'] },
        ],
        appearance: { paddingTop: 'md', paddingBottom: 'lg', width: 'contained' },
      },
      {
        blockType: 'faq',
        heading: 'Sizing questions',
        headingLevel: 'h2',
        source: 'category',
        category: 'sizing',
        emitSchema: true,
        appearance: { background: 'chalk', paddingTop: 'lg', paddingBottom: 'lg', width: 'contained' },
      },
      {
        blockType: 'cta',
        heading: 'Still not sure?',
        body: 'Tell us your measurements and what you are training for, and we will tell you what to order.',
        links: [customButton('Ask us', '/contact')],
        appearance: { paddingTop: 'lg', paddingBottom: 'lg' },
      },
    ],
    seo: {
      title: 'Size & Fit Guide — how to find your size',
      description:
        'Body measurement charts for every size XXS–4XL, an explanation of our five fits, and honest guidance on what to do if you are between sizes.',
      focusKeyword: 'activewear size guide',
    },
  })

  // -------------------------------------------------------------- FAQ
  await createPage({
    title: 'Frequently Asked Questions',
    slug: 'faq',
    layout: [
      { blockType: 'faq', heading: 'Ordering', headingLevel: 'h2', source: 'category', category: 'ordering', emitSchema: true, appearance: { width: 'contained', paddingTop: 'lg', paddingBottom: 'sm' } },
      { blockType: 'faq', heading: 'Shipping & delivery', headingLevel: 'h2', source: 'category', category: 'shipping', emitSchema: false, appearance: { width: 'contained', paddingTop: 'sm', paddingBottom: 'sm' } },
      { blockType: 'faq', heading: 'Returns & exchanges', headingLevel: 'h2', source: 'category', category: 'returns', emitSchema: false, appearance: { width: 'contained', paddingTop: 'sm', paddingBottom: 'sm' } },
      { blockType: 'faq', heading: 'Sizing & fit', headingLevel: 'h2', source: 'category', category: 'sizing', emitSchema: false, appearance: { width: 'contained', paddingTop: 'sm', paddingBottom: 'sm' } },
      { blockType: 'faq', heading: 'Product care', headingLevel: 'h2', source: 'category', category: 'care', emitSchema: false, appearance: { width: 'contained', paddingTop: 'sm', paddingBottom: 'sm' } },
      { blockType: 'faq', heading: 'Materials', headingLevel: 'h2', source: 'category', category: 'materials', emitSchema: false, appearance: { width: 'contained', paddingTop: 'sm', paddingBottom: 'sm' } },
      { blockType: 'faq', heading: 'Accounts & privacy', headingLevel: 'h2', source: 'category', category: 'account', emitSchema: false, appearance: { width: 'contained', paddingTop: 'sm', paddingBottom: 'md' } },
      {
        blockType: 'cta',
        heading: 'Not answered here?',
        body: 'We reply to everything within two working days.',
        links: [customButton('Contact us', '/contact')],
        appearance: { background: 'chalk', paddingTop: 'lg', paddingBottom: 'lg' },
      },
    ],
    seo: {
      title: 'FAQs — delivery, returns, sizing, and care',
      description:
        'Answers on delivery times, returns, finding your size, caring for technical fabrics, and what our clothes are made from.',
      focusKeyword: 'kineta faq',
    },
  })

  // ---------------------------------------------------------- CONTACT
  await createPage({
    title: 'Contact',
    slug: 'contact',
    layout: [
      {
        blockType: 'form',
        eyebrow: 'Contact',
        heading: 'Talk to us',
        headingLevel: 'h2',
        intro: 'Real people, two working days, no ticket numbers.',
        form: formIds.contact,
        sidebar: rich([
          { h3: 'Customer service' },
          'hello@kineta.example',
          'Monday to Friday, 9am–5pm GMT',
          { h3: 'Press' },
          'press@kineta.example',
          { h3: 'Wholesale' },
          'wholesale@kineta.example',
          { h3: 'Registered address' },
          '[PLACEHOLDER] A real registered trading address is a legal requirement for selling online in the UK, the EU, and most other markets. Do not publish an invented one.',
        ]),
        appearance: { paddingTop: 'lg', paddingBottom: 'lg', width: 'contained' },
      },
    ],
    seo: {
      title: 'Contact KINETA',
      description: 'Get in touch about an order, sizing, returns, press, or wholesale. We reply within two working days.',
      focusKeyword: 'contact kineta',
    },
  })

  // -------------------------------------------------------- POLICY PAGES
  const policyPages: Array<{ title: string; slug: string; body: Line[]; description: string }> = [
    {
      title: 'Shipping & Delivery',
      slug: 'shipping-and-delivery',
      description: 'Delivery options, timescales, and costs for the UK and internationally.',
      body: [
        { h2: 'US shipping' },
        { ul: [
          'Standard — 3–5 business days. Free over $75, otherwise $4.95.',
          'Expedited — 2 business days, $9.95.',
          'Next day — order before 2pm ET, $19.95.',
        ] },
        { h2: 'International shipping' },
        'Rates and timescales are calculated at checkout by destination.',
        { h2: 'Customs and import duty' },
        'Orders shipped outside the United States may attract import duty and local taxes, which are the responsibility of the recipient and are not included in the price shown.',
        { h2: 'Sales tax' },
        'Sales tax is calculated at checkout based on your shipping address. [PLACEHOLDER: US sales tax is determined per state and, in many states, per locality — economic nexus thresholds differ in every one. This must be configured against real tax rules before trading.]',
        '[PLACEHOLDER] This page is illustrative. Shipping timescales, prices, carrier terms, and duty handling must reflect your actual carrier contracts and be reviewed by a qualified lawyer.',
      ],
    },
    {
      title: 'Returns & Exchanges',
      slug: 'returns-and-exchanges',
      description: 'How to return or exchange an item, and the timescales that apply.',
      body: [
        { h2: 'Our returns window' },
        'You have 30 days from delivery to return anything unworn with tags attached, for a full refund.',
        { h2: 'Your statutory rights' },
        'Consumer protection rules differ by market. In the UK and EU you have a statutory right to cancel a distance-selling contract within 14 days of delivery, independent of our policy. In the US there is no federal return mandate, but several states regulate how a refund policy must be disclosed, and card-network chargeback rules apply regardless. Nothing here reduces any right you have.',
        { h2: 'Exceptions' },
        { ul: [
          'Socks and underwear cannot be returned once the hygiene seal is broken.',
          'Items returned worn, washed, or without tags may be refused.',
        ] },
        { h2: 'Faulty items' },
        'If something is faulty, contact us. Statutory rights in respect of faulty goods are not time-limited to our returns window.',
        '[PLACEHOLDER] This page is illustrative and has not been reviewed by a lawyer. Consumer returns law differs by market — and in the US, by state — and a non-compliant policy is directly enforceable against you.',
      ],
    },
    {
      title: 'Privacy Policy',
      slug: 'privacy-policy',
      description: 'How we handle personal data.',
      body: [
        { h2: 'This is placeholder text' },
        '[PLACEHOLDER] This is not a privacy policy. A real one must be drafted for your specific business by someone qualified, and must set out at minimum: the identity of the data controller, what personal data you collect, your lawful basis for each processing purpose, retention periods, the processors you share data with, international transfer mechanisms, and the rights available to data subjects and how to exercise them.',
        'Publishing a generic or borrowed privacy policy is a regulatory risk and provides no protection.',
        { h2: 'What this site actually does' },
        { ul: [
          'Stores form submissions, including any personal data entered, in the CMS database.',
          'Sets a strictly necessary cookie for CMS authentication when a staff member signs in.',
          'Loads analytics and advertising scripts only after the visitor consents to that category.',
        ] },
      ],
    },
    {
      title: 'Terms & Conditions',
      slug: 'terms-and-conditions',
      description: 'The terms on which we sell.',
      body: [
        { h2: 'This is placeholder text' },
        '[PLACEHOLDER] These are not terms and conditions. Terms of sale form a binding contract and must be drafted by a qualified lawyer for the markets you sell into. They should cover at minimum: contract formation, pricing and payment, delivery and risk, cancellation and returns, liability and its limits, intellectual property, governing law, and dispute resolution.',
      ],
    },
    {
      title: 'Cookie Policy',
      slug: 'cookie-policy',
      description: 'What cookies this site sets and why.',
      body: [
        { h2: 'Categories we use' },
        { ul: [
          '**Strictly necessary** — required for the site to function. These are set without consent because the site cannot work without them.',
          '**Functional** — remembers preferences such as size and currency.',
          '**Analytics** — helps us understand which pages work.',
          '**Advertising** — measures advertising and enables remarketing.',
        ] },
        'Everything other than strictly necessary loads only after you accept that category. You can change your choice at any time from the Cookie preferences link in the footer.',
        { h2: 'Placeholder notice' },
        '[PLACEHOLDER] A complete cookie policy must list each individual cookie, its provider, purpose, and duration. That list can only be produced once the actual tracking configuration is finalised, and should be reviewed by a lawyer.',
      ],
    },
    {
      title: 'Accessibility Statement',
      slug: 'accessibility-statement',
      description: 'Our accessibility commitments and known issues.',
      body: [
        { h2: 'Our commitment' },
        'This site is built to meet WCAG 2.2 Level AA. That covers keyboard operation throughout, visible focus states, colour contrast, semantic structure, accessible forms and error messaging, and respect for reduced-motion preferences.',
        { h2: 'What we have done' },
        { ul: [
          'Every interactive control is reachable and operable by keyboard, with a visible focus indicator.',
          'Colour is never the only means of conveying information — colour swatches always carry their name.',
          'Form errors are announced and focus moves to the first invalid field.',
          'Motion, including the announcement rotator and video backgrounds, stops for visitors who prefer reduced motion.',
          'Touch targets meet the 44px minimum.',
        ] },
        { h2: 'Known limitations' },
        '[PLACEHOLDER] This section must list the real, tested limitations of your live site. An accessibility statement that claims full conformance without an audit is itself a problem. Commission an audit including testing with assistive technology and real users before publishing this page.',
        { h2: 'Tell us' },
        'If you hit a barrier on this site, email hello@kineta.example and we will fix it.',
      ],
    },
  ]

  for (const page of policyPages) {
    await createPage({
      title: page.title,
      slug: page.slug,
      pageType: 'policy',
      placeholderLegal: true,
      layout: [
        {
          blockType: 'text',
          content: rich(page.body),
          appearance: { width: 'narrow', paddingTop: 'md', paddingBottom: 'lg' },
        },
      ],
      seo: { title: page.title, description: page.description, noIndex: false },
    })
  }

  // ------------------------------------------------------------ REDIRECT
  // The shop-all and journal routes are real routes, not pages, so the nav
  // links to them directly. Nothing to seed here beyond what next.config sets.

  log(`${Object.keys(pageIds).length} pages created`)

  // ------------------------------------------------------------- GLOBALS
  log('Configuring globals…')

  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      brandName: 'KINETA',
      tagline: 'Move with intent.',
      logo: media.logo,
      logoAlt: media.logoAlt,
      favicon: media.logo,
      logoHeight: 22,
      colours: {
        ink: '#111318',
        chalk: '#F6F4F0',
        signal: '#FF4A1C',
        moss: '#1F3D2B',
        grey: '#6E7280',
        success: '#1F7A4D',
        warning: '#B4731A',
        error: '#C0392B',
      },
      typography: {
        displayFont: 'archivo',
        bodyFont: 'instrument',
        displayWeight: '700',
        displayTracking: 'tight',
        displayCase: 'none',
        baseSize: 16,
        scale: 'major-third',
      },
      buttons: { radius: 'sharp', textCase: 'upper' },
      cornerRadius: 'sharp',
      header: {
        layout: 'logoLeft',
        sticky: true,
        transparentOverHero: true,
        showSearch: true,
      },
      footer: {
        layout: 'columns',
        blurb:
          'Activewear designed around how people actually move, in a size range where every size is properly drafted.',
        showNewsletter: true,
        copyrightText: '© {year} KINETA. A fictional brand, built as a demonstration.',
        legalNote:
          '[PLACEHOLDER] KINETA is not a real company. Before trading, this line must carry your registered company name, company number, and registered office address — a legal requirement in the UK, the EU, and most other markets.',
      },
      contact: {
        supportEmail: 'hello@kineta.example',
        pressEmail: 'press@kineta.example',
        wholesaleEmail: 'wholesale@kineta.example',
        supportHours: 'Monday to Friday, 9am–5pm GMT',
        address: '[PLACEHOLDER] No registered address. Do not publish an invented one.',
        addressIsPlaceholder: true,
      },
      social: [
        { platform: 'instagram', url: 'https://example.com/kineta', handle: '@kineta' },
        { platform: 'tiktok', url: 'https://example.com/kineta', handle: '@kineta' },
        { platform: 'strava', url: 'https://example.com/kineta', handle: 'KINETA Run Club' },
      ],
      commerce: {
        currency: 'USD',
        locale: 'en-US',
        measurementSystem: 'imperial',
        pricesIncludeTax: true,
        freeShippingThreshold: 7500,
        shippingMessage: 'Free US shipping over $75 · Dispatched within one business day',
        returnsMessage: '30-day returns on unworn items with tags attached',
        lowStockMessage: 'Only a few left',
      },
      maintenanceMode: false,
    },
    overrideAccess: true,
  })

  await payload.updateGlobal({
    slug: 'seo-defaults',
    data: {
      titleTemplate: '%s | KINETA',
      defaultTitle: 'KINETA — Activewear built to move with you',
      defaultDescription:
        'Performance activewear for training, running, yoga, and everyday movement. Considered fabrics, honest fit guidance, and an XXS–4XL range where every size is properly drafted.',
      defaultOgImage: media['og-default'],
      organisation: {
        legalName: 'KINETA (fictional demonstration brand)',
        sameAs: ['https://example.com/kineta'],
      },
      searchEngineVisibility: true,
      sitemapExclusions: [],
    },
    overrideAccess: true,
  })

  await payload.updateGlobal({
    slug: 'announcement-bar',
    data: {
      enabled: true,
      background: 'ink',
      rotationSeconds: 6,
      dismissible: true,
      messages: [
        { text: 'Free US shipping over $75', link: { type: 'custom', url: '/shipping-and-delivery', label: 'Free US shipping over $75' } },
        { text: 'New in — the Autumn Layers edit', link: { type: 'custom', url: '/collections/recovery', label: 'New in — the Autumn Layers edit' } },
        { text: '30-day returns, no questions', link: { type: 'custom', url: '/returns-and-exchanges', label: '30-day returns, no questions' } },
      ],
    },
    overrideAccess: true,
  })

  await payload.updateGlobal({
    slug: 'cookie-consent',
    data: {
      enabled: true,
      position: 'bottom',
      heading: 'Cookies',
      body: 'We use cookies to run the shop, understand how it is used, and — with your permission — to measure our advertising. You can change your mind at any time.',
      acceptLabel: 'Accept all',
      rejectLabel: 'Reject all',
      preferencesLabel: 'Choose',
      equalProminence: true,
      reconsentDays: 182,
      privacyPolicy: {
        privacyLink: { type: 'custom', url: '/privacy-policy', label: 'Privacy policy' },
      },
    },
    overrideAccess: true,
  })

  // ---------------------------------------------------------- NAVIGATION
  log('Building navigation…')

  await payload.updateGlobal({
    slug: 'navigation',
    data: {
      main: [
        {
          label: 'New',
          style: 'simple',
          badge: 'new',
          link: navLink('New', 'collections', collectionIds['new-arrivals']),
        },
        {
          label: 'Women',
          style: 'mega',
          badge: 'none',
          link: navLink('Women', 'collections', collectionIds.womens),
          columns: [
            {
              heading: 'Shop',
              links: [
                { ...navLink('All women’s', 'collections', collectionIds.womens), badge: 'none' },
                { ...navCustom('Leggings', '/collections/women?category=leggings'), badge: 'none' },
                { ...navCustom('Sports bras', '/collections/women?category=sports-bras'), badge: 'none' },
                { ...navCustom('Tops & tanks', '/collections/women?category=tanks'), badge: 'none' },
                { ...navCustom('Shorts', '/collections/women?category=shorts'), badge: 'none' },
                { ...navCustom('Joggers', '/collections/women?category=joggers'), badge: 'none' },
              ],
            },
            {
              heading: 'By activity',
              links: [
                { ...navLink('Running', 'collections', collectionIds.running), badge: 'none' },
                { ...navLink('Training', 'collections', collectionIds.training), badge: 'none' },
                { ...navLink('Yoga & studio', 'collections', collectionIds['yoga-studio']), badge: 'none' },
                { ...navLink('Recovery', 'collections', collectionIds.recovery), badge: 'none' },
              ],
            },
            {
              heading: 'Collections',
              links: [
                { ...navLink('Best sellers', 'collections', collectionIds['best-sellers']), badge: 'none' },
                { ...navLink('Matching sets', 'collections', collectionIds['matching-sets']), badge: 'none' },
                { ...navLink('Considered materials', 'collections', collectionIds.sustainable), badge: 'none' },
                { ...navLink('Sale', 'collections', collectionIds.sale), badge: 'sale' },
              ],
            },
          ],
          featured: [
            {
              image: media['col-new-arrivals-tile'],
              heading: 'New in',
              caption: 'The latest pieces',
              ...navLink('New in', 'collections', collectionIds['new-arrivals']),
            },
          ],
        },
        {
          label: 'Men',
          style: 'mega',
          badge: 'none',
          link: navLink('Men', 'collections', collectionIds.mens),
          columns: [
            {
              heading: 'Shop',
              links: [
                { ...navLink('All men’s', 'collections', collectionIds.mens), badge: 'none' },
                { ...navCustom('Training tops', '/collections/men?category=training-tops'), badge: 'none' },
                { ...navCustom('Shorts', '/collections/men?category=shorts'), badge: 'none' },
                { ...navCustom('Compression', '/collections/men?category=compression'), badge: 'none' },
                { ...navCustom('Hoodies', '/collections/men?category=hoodies'), badge: 'none' },
              ],
            },
            {
              heading: 'By activity',
              links: [
                { ...navLink('Running', 'collections', collectionIds.running), badge: 'none' },
                { ...navLink('Training', 'collections', collectionIds.training), badge: 'none' },
                { ...navLink('Recovery', 'collections', collectionIds.recovery), badge: 'none' },
                { ...navLink('Outdoor', 'collections', collectionIds.outdoor), badge: 'none' },
              ],
            },
          ],
          featured: [
            {
              image: media['col-training-tile'],
              heading: 'Training',
              caption: 'Built for load',
              ...navLink('Training', 'collections', collectionIds.training),
            },
          ],
        },
        {
          label: 'Unisex',
          style: 'dropdown',
          badge: 'none',
          link: navLink('Unisex', 'collections', collectionIds.unisex),
          columns: [
            {
              heading: 'Shop',
              links: [
                { ...navLink('All unisex', 'collections', collectionIds.unisex), badge: 'none' },
                { ...navCustom('Hoodies', '/collections/unisex?category=hoodies'), badge: 'none' },
                { ...navCustom('Socks', '/collections/unisex?category=socks'), badge: 'none' },
                { ...navCustom('Bags', '/collections/unisex?category=bags'), badge: 'none' },
              ],
            },
          ],
        },
        {
          label: 'Collections',
          style: 'dropdown',
          badge: 'none',
          link: navCustom('Collections', '/shop-all'),
          columns: [
            {
              heading: 'By activity',
              links: [
                { ...navLink('Running', 'collections', collectionIds.running), badge: 'none' },
                { ...navLink('Training', 'collections', collectionIds.training), badge: 'none' },
                { ...navLink('Yoga & studio', 'collections', collectionIds['yoga-studio']), badge: 'none' },
                { ...navLink('Everyday', 'collections', collectionIds['everyday-essentials']), badge: 'none' },
                { ...navLink('Recovery', 'collections', collectionIds.recovery), badge: 'none' },
                { ...navLink('Outdoor', 'collections', collectionIds.outdoor), badge: 'none' },
              ],
            },
          ],
        },
        {
          label: 'Journal',
          style: 'simple',
          badge: 'none',
          link: navCustom('Journal', '/journal'),
        },
        {
          label: 'Sale',
          style: 'simple',
          badge: 'sale',
          link: navLink('Sale', 'collections', collectionIds.sale),
        },
      ],
      useMainForMobile: true,
      mobileFooterLinks: [
        navCustom('Size & fit guide', '/size-and-fit-guide'),
        navCustom('Delivery', '/shipping-and-delivery'),
        navCustom('Returns', '/returns-and-exchanges'),
        navCustom('Contact', '/contact'),
      ],
      utility: [
        { ...navCustom('Help', '/faq'), icon: 'help' },
        { ...navCustom('Size guide', '/size-and-fit-guide'), icon: 'store' },
      ],
      footerColumns: [
        {
          heading: 'Shop',
          links: [
            navCustom('Shop all', '/shop-all'),
            navLink('New arrivals', 'collections', collectionIds['new-arrivals']),
            navLink('Best sellers', 'collections', collectionIds['best-sellers']),
            navLink('Women', 'collections', collectionIds.womens),
            navLink('Men', 'collections', collectionIds.mens),
            navLink('Unisex', 'collections', collectionIds.unisex),
            navLink('Sale', 'collections', collectionIds.sale),
          ],
        },
        {
          heading: 'Activity',
          links: [
            navLink('Running', 'collections', collectionIds.running),
            navLink('Training', 'collections', collectionIds.training),
            navLink('Yoga & studio', 'collections', collectionIds['yoga-studio']),
            navLink('Recovery', 'collections', collectionIds.recovery),
            navLink('Outdoor', 'collections', collectionIds.outdoor),
          ],
        },
        {
          heading: 'Help',
          links: [
            navCustom('Size & fit guide', '/size-and-fit-guide'),
            navCustom('Delivery', '/shipping-and-delivery'),
            navCustom('Returns & exchanges', '/returns-and-exchanges'),
            navCustom('FAQs', '/faq'),
            navCustom('Contact us', '/contact'),
          ],
        },
        {
          heading: 'About',
          links: [
            navCustom('Our story', '/about'),
            navCustom('Our materials', '/our-materials'),
            navCustom('Responsibility', '/sustainability'),
            navCustom('The Journal', '/journal'),
          ],
        },
      ],
      legalLinks: [
        navCustom('Privacy', '/privacy-policy'),
        navCustom('Terms', '/terms-and-conditions'),
        navCustom('Cookies', '/cookie-policy'),
        navCustom('Accessibility', '/accessibility-statement'),
      ],
    },
    overrideAccess: true,
  })

  // --------------------------------------------------- EXAMPLE TRACKING
  // Created disabled, as documented examples rather than live tags.
  log('Adding example tracking-script entries (all disabled)…')

  const exampleScripts = [
    {
      name: 'Google Analytics 4 — example',
      description:
        'Example entry. Replace the measurement ID with your own and enable it. Loads only after the visitor accepts analytics cookies.',
      preset: 'ga4',
      trackingId: 'G-EXAMPLE123',
      placement: 'head',
      consentCategory: 'analytics',
    },
    {
      name: 'Meta Pixel — example',
      description: 'Example entry. Loads only after the visitor accepts advertising cookies.',
      preset: 'metaPixel',
      trackingId: '000000000000000',
      placement: 'head',
      consentCategory: 'advertising',
    },
    {
      name: 'Microsoft Clarity — example',
      description: 'Session replay. Note that replay tools record interactions, so treat them as analytics at minimum.',
      preset: 'clarity',
      trackingId: 'example123',
      placement: 'head',
      consentCategory: 'analytics',
    },
  ]

  for (const script of exampleScripts) {
    const existing = await payload.find({
      collection: 'tracking-scripts',
      where: { name: { equals: script.name } },
      limit: 1,
      overrideAccess: true,
    })
    if (existing.docs[0]) continue
    await payload.create({
      collection: 'tracking-scripts',
      data: {
        ...script,
        enabled: false,
        loadStrategy: 'afterInteractive',
        scope: { mode: 'global', devices: 'all' },
      } as never,
      overrideAccess: true,
    })
  }

  return pageIds
}
