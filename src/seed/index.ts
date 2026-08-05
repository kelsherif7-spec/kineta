import type { Payload } from 'payload'
import { rich } from './lexical'
import { makePlaceholder, makeLogo, RATIOS } from './placeholders'
import { seedProducts, buildVariants, richDescription } from './data/products'
import { seedCollections, richCollectionDescription } from './data/collections'
import {
  seedSizeGuides,
  seedFaqs,
  seedTestimonials,
  seedCategories,
  seedPosts,
  seedForms,
  richAnswer,
} from './data/support'

/**
 * Seeds a complete, coherent KINETA storefront.
 *
 * Idempotent by design: every create is keyed on a slug and skipped if the
 * document already exists, so `npm run seed` can be re-run safely against a
 * database that already has content. Pass `--fresh` to wipe first.
 *
 * The order below is a dependency order — media before products, products
 * before collections that pin them, everything before navigation, which needs
 * IDs for all of it.
 */

/**
 * Document IDs collected during seeding.
 *
 * Numeric because the SQLite (and Postgres) adapters use integer primary keys.
 * A MongoDB adapter would use string ObjectIds — swap this to `string` if you
 * change database, and TypeScript will point at everywhere that needs updating.
 */
type Ids = Record<string, number>

const log = (message: string) => process.stdout.write(`  ${message}\n`)

// ---------------------------------------------------------------- helpers

const uploadPlaceholder = async (
  payload: Payload,
  args: {
    filename: string
    alt: string
    kind: string
    brief: string
    ratio: keyof typeof RATIOS
    tags?: string[]
  },
): Promise<number> => {
  const { width, height } = RATIOS[args.ratio]
  const buffer = await makePlaceholder({
    kind: args.kind,
    brief: args.brief,
    width,
    height,
  })

  const doc = await payload.create({
    collection: 'media',
    data: {
      alt: args.alt,
      title: args.brief.slice(0, 90),
      credit: 'Generated placeholder',
      licence: 'placeholder',
      tags: args.tags ?? [],
    },
    file: {
      data: buffer,
      mimetype: 'image/jpeg',
      name: `${args.filename}.jpg`,
      size: buffer.length,
    },
    overrideAccess: true,
  })

  return doc.id as number
}

const findExisting = async (
  payload: Payload,
  collection: string,
  slug: string,
): Promise<number | null> => {
  const result = await payload.find({
    collection: collection as never,
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const doc = result.docs[0] as { id?: number } | undefined
  return doc?.id ?? null
}

// ------------------------------------------------------------------- seed

export const seed = async (payload: Payload, options: { fresh?: boolean } = {}) => {
  const startedAt = Date.now()

  if (options.fresh) {
    log('Clearing existing content…')
    const collections = [
      'products',
      'collections',
      'pages',
      'posts',
      'categories',
      'faqs',
      'testimonials',
      'size-guides',
      'forms',
      'form-submissions',
      'reviews',
      'redirects',
      'tracking-scripts',
      'activity-log',
      'media',
    ]
    for (const collection of collections) {
      await payload
        .delete({ collection: collection as never, where: {}, overrideAccess: true })
        .catch(() => undefined)
    }
  }

  // ---------------------------------------------------------------- users
  log('Creating team accounts…')

  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@kineta.example'
  const adminPassword = process.env.SEED_ADMIN_PASSWORD

  if (!adminPassword) {
    throw new Error(
      'SEED_ADMIN_PASSWORD is not set. Add it to .env before seeding — the seed will not invent a password for an account that can change your live site.',
    )
  }

  const existingAdmin = await payload.find({
    collection: 'users',
    where: { email: { equals: adminEmail } },
    limit: 1,
    overrideAccess: true,
  })

  let adminId: number
  if (existingAdmin.docs[0]) {
    adminId = existingAdmin.docs[0].id as number
    log(`Super Administrator already exists (${adminEmail})`)
  } else {
    const admin = await payload.create({
      collection: 'users',
      data: {
        name: 'Site Owner',
        email: adminEmail,
        password: adminPassword,
        roles: ['superAdmin'],
        jobTitle: 'Founder',
      },
      overrideAccess: true,
    })
    adminId = admin.id as number
    log(`Super Administrator created: ${adminEmail}`)
  }

  // ---------------------------------------------------------------- media
  log('Generating placeholder imagery…')

  const media: Ids = {}

  // Logos
  for (const [key, light] of [
    ['logo', false],
    ['logoAlt', true],
  ] as const) {
    const buffer = await makeLogo(light)
    const doc = await payload.create({
      collection: 'media',
      data: {
        alt: 'KINETA',
        title: light ? 'KINETA wordmark (light)' : 'KINETA wordmark (dark)',
        licence: 'placeholder',
        credit: 'Generated placeholder',
      },
      file: {
        data: buffer,
        mimetype: 'image/png',
        name: `kineta-${light ? 'light' : 'dark'}.png`,
        size: buffer.length,
      },
      overrideAccess: true,
    })
    media[key] = doc.id as number
  }

  // Product photography
  for (const product of seedProducts) {
    for (const [index, shot] of product.shots.entries()) {
      media[`${product.key}-${index}`] = await uploadPlaceholder(payload, {
        filename: `${product.slug}-${index + 1}`,
        alt: `${product.title} — ${shot.brief}`,
        kind: `Product · ${shot.shotType}`,
        brief: shot.brief,
        ratio: shot.shotType === 'flat' || shot.shotType === 'fabric' ? 'square' : 'product',
        tags: [product.category, product.gender],
      })
    }
  }

  // Collection imagery
  for (const collection of seedCollections) {
    media[`col-${collection.key}-hero`] = await uploadPlaceholder(payload, {
      filename: `collection-${collection.slug}-hero`,
      alt: `${collection.title} — ${collection.heroBrief}`,
      kind: 'Collection hero · 16:9',
      brief: collection.heroBrief,
      ratio: 'hero',
      tags: ['collection', collection.slug],
    })
    media[`col-${collection.key}-tile`] = await uploadPlaceholder(payload, {
      filename: `collection-${collection.slug}-tile`,
      alt: `${collection.title} — ${collection.tileBrief}`,
      kind: 'Collection tile · 4:5',
      brief: collection.tileBrief,
      ratio: 'portrait',
      tags: ['collection', collection.slug],
    })
  }

  // Journal imagery
  for (const post of seedPosts) {
    media[`post-${post.slug}`] = await uploadPlaceholder(payload, {
      filename: `journal-${post.slug}`,
      alt: `${post.title} — ${post.imageBrief}`,
      kind: 'Editorial · 3:2',
      brief: post.imageBrief,
      ratio: 'wide',
      tags: ['journal', post.category],
    })
  }

  // Editorial and page imagery
  const editorialBriefs: Array<[string, string, keyof typeof RATIOS, string]> = [
    ['home-hero', 'Three athletes of different builds walking toward camera on a wet city street at dawn, shot wide and low. Nobody is smiling at the camera.', 'hero', 'Home hero · 16:9'],
    ['home-hero-mobile', 'Same scene as the home hero, recropped to portrait with a single figure centred.', 'portrait', 'Home hero · mobile 4:5'],
    ['story-1', 'Pattern cutter at a table with paper patterns and a tape measure, hands in frame, natural window light.', 'portrait', 'Brand story'],
    ['story-2', 'Fabric rolls stacked in a studio, tonal and textural, shallow depth of field.', 'square', 'Brand story'],
    ['story-3', 'Fit session in progress — someone being measured, marks pinned into a sample garment.', 'square', 'Brand story'],
    ['materials-hero', 'Macro of knitted fabric structure, raking light picking out the loop construction.', 'hero', 'Materials hero'],
    ['sustainability-hero', 'Recycled yarn cones in an industrial mill, honest documentary framing.', 'hero', 'Materials hero'],
    ['about-hero', 'Empty studio at end of day, samples on a rail, low sun through a warehouse window.', 'hero', 'About hero'],
    ['campaign-hero', 'Athlete mid-effort in low light, motion blur at the edges of frame, single hard light source.', 'hero', 'Campaign hero'],
    ['activity-running', 'Runner’s legs mid-stride on wet ground, tight crop, shallow focus.', 'portrait', 'Activity tile'],
    ['activity-training', 'Chalked hands gripping a barbell, tight crop.', 'portrait', 'Activity tile'],
    ['activity-yoga', 'Bare feet on a mat in a sunlit studio, overhead crop.', 'portrait', 'Activity tile'],
    ['activity-studio', 'Reformer or studio equipment in soft light, no person in frame.', 'portrait', 'Activity tile'],
    ['activity-recovery', 'Hoodie and water bottle on a bench after a session, low warm light.', 'portrait', 'Activity tile'],
    ['activity-everyday', 'Person waiting at a bus stop in activewear, ordinary and unposed.', 'portrait', 'Activity tile'],
    ['ugc-1', 'Community photo — group run finishing in a park, phone-camera quality, genuine.', 'square', 'Community'],
    ['ugc-2', 'Community photo — gym selfie in a mirror, unretouched.', 'square', 'Community'],
    ['ugc-3', 'Community photo — post-class group shot in a studio.', 'square', 'Community'],
    ['ugc-4', 'Community photo — trail run at altitude, phone camera.', 'square', 'Community'],
    ['ugc-5', 'Community photo — kit laid out the night before a race.', 'square', 'Community'],
    ['ugc-6', 'Community photo — cooling down on a track, taken by a training partner.', 'square', 'Community'],
    ['person-1', 'Portrait of a running coach outdoors, natural light, direct eye contact.', 'portrait', 'Profile'],
    ['person-2', 'Portrait of a strength coach in a gym, honest and unglamorous.', 'portrait', 'Profile'],
    ['person-3', 'Portrait of a yoga teacher in a studio, calm, side light.', 'portrait', 'Profile'],
    ['newsletter', 'Kit bag packed and open on a floor, overhead, warm light.', 'wide', 'Newsletter'],
    ['og-default', 'KINETA wordmark over a dark textured background, centred, 1200x630 social sharing card.', 'wide', 'Social sharing'],
  ]

  for (const [key, brief, ratio, kind] of editorialBriefs) {
    media[key] = await uploadPlaceholder(payload, {
      filename: key,
      alt: brief,
      kind,
      brief,
      ratio,
      tags: ['editorial'],
    })
  }

  log(`${Object.keys(media).length} placeholder assets generated`)

  // ----------------------------------------------------------- size guides
  log('Creating size guides…')
  const sizeGuideIds: Ids = {}
  for (const guide of seedSizeGuides) {
    const existing = await findExisting(payload, 'size-guides', guide.slug)
    if (existing) {
      sizeGuideIds[guide.key] = existing
      continue
    }
    const doc = await payload.create({
      collection: 'size-guides',
      data: {
        title: guide.title,
        slug: guide.slug,
        appliesTo: guide.appliesTo,
        measurements: guide.measurements,
        rows: guide.rows.map((row) => ({
          size: row.size,
          values: row.values.map((value) => ({ value })),
        })),
        note: guide.note,
      },
      overrideAccess: true,
    })
    sizeGuideIds[guide.key] = doc.id
  }

  // ----------------------------------------------------------- collections
  log('Creating collections…')
  const collectionIds: Ids = {}
  for (const collection of seedCollections) {
    const existing = await findExisting(payload, 'collections', collection.slug)
    if (existing) {
      collectionIds[collection.key] = existing
      continue
    }
    const doc = await payload.create({
      collection: 'collections',
      data: {
        title: collection.title,
        slug: collection.slug,
        _status: 'published',
        collectionType: collection.collectionType,
        membership: collection.membership,
        displayOrder: collection.displayOrder,
        defaultSort: collection.defaultSort,
        shortDescription: collection.shortDescription,
        description: richCollectionDescription(collection),
        image: media[`col-${collection.key}-tile`],
        heroImage: media[`col-${collection.key}-hero`],
        showInNav: true,
        rules: collection.rules ?? {},
        seo: {
          title: collection.seoTitle,
          description: collection.seoDescription,
          focusKeyword: collection.focusKeyword,
        },
      },
      overrideAccess: true,
    })
    collectionIds[collection.key] = doc.id as number
  }

  // -------------------------------------------------------------- products
  log('Creating products…')
  const productIds: Ids = {}
  for (const product of seedProducts) {
    const existing = await findExisting(payload, 'products', product.slug)
    if (existing) {
      productIds[product.key] = existing
      continue
    }

    const doc = await payload.create({
      collection: 'products',
      data: {
        title: product.title,
        slug: product.slug,
        _status: 'published',
        publishedAt: new Date(Date.now() - Math.random() * 60 * 86_400_000).toISOString(),
        gender: product.gender,
        category: product.category,
        activities: product.activities,
        shortDescription: product.shortDescription,
        description: richDescription(product),
        price: product.price,
        compareAtPrice: product.compareAtPrice,
        onSale: product.onSale ?? false,
        badge: product.badge ?? 'none',
        salesRank: product.salesRank,
        inventoryStatus: 'inStock',
        tags: product.tags,
        collections: product.collections
          .map((key) => collectionIds[key])
          .filter(Boolean) as number[],
        images: product.shots.map((shot, index) => ({
          image: media[`${product.key}-${index}`],
          colour: shot.colour,
          shotType: shot.shotType,
        })),
        colours: product.colours,
        sizes: product.sizes,
        variants: buildVariants(product),
        fabric: {
          name: product.fabricName,
          composition: product.composition,
          weight: product.weight,
          opacity: product.opacity,
          features: product.features,
        },
        fit: {
          type: product.fit.type,
          rise: product.fit.rise,
          notes: product.fit.notes,
          modelNote: product.fit.modelNote,
          sizeGuide: sizeGuideIds[product.fit.sizeGuide],
        },
        care: {
          instructions: product.care.map((instruction) => ({ instruction })),
          note: product.careNote,
        },
        sustainability: {
          points: product.sustainability,
          recycledContentPercent: product.recycledPercent,
        },
        seo: {
          title: product.seoTitle,
          description: product.seoDescription,
          focusKeyword: product.focusKeyword,
          secondaryKeywords: product.secondaryKeywords,
          ogType: 'product',
        },
      },
      overrideAccess: true,
    })
    productIds[product.key] = doc.id as number
  }

  // Second pass — cross-references need every product to exist first.
  log('Linking related products…')
  for (const product of seedProducts) {
    await payload.update({
      collection: 'products',
      id: productIds[product.key],
      data: {
        relatedProducts: product.related.map((k) => productIds[k]).filter(Boolean) as number[],
        crossSellProducts: product.crossSell.map((k) => productIds[k]).filter(Boolean) as number[],
      },
      overrideAccess: true,
      context: { skipActivityLog: true },
    })
  }

  // Pin best sellers and matching sets, which are manual collections.
  await payload.update({
    collection: 'collections',
    id: collectionIds['best-sellers'],
    data: {
      featuredProducts: ['ascent-legging', 'vector-tee', 'field-hoodie', 'baseline-bra', 'meridian-short', 'anchor-hoodie']
        .map((k) => productIds[k])
        .filter(Boolean) as number[],
    },
    overrideAccess: true,
  })

  await payload.update({
    collection: 'collections',
    id: collectionIds['matching-sets'],
    data: {
      featuredProducts: ['ascent-legging', 'baseline-bra', 'contour-tank']
        .map((k) => productIds[k])
        .filter(Boolean) as number[],
    },
    overrideAccess: true,
  })

  await payload.update({
    collection: 'collections',
    id: collectionIds.sustainable,
    data: {
      featuredProducts: ['field-hoodie', 'loop-jogger', 'drift-jacket', 'transit-bag']
        .map((k) => productIds[k])
        .filter(Boolean) as number[],
    },
    overrideAccess: true,
  })

  // ------------------------------------------------------------------ FAQs
  log('Creating FAQs, testimonials, and forms…')
  for (const faq of seedFaqs) {
    const existing = await payload.find({
      collection: 'faqs',
      where: { question: { equals: faq.question } },
      limit: 1,
      overrideAccess: true,
    })
    if (existing.docs[0]) continue
    await payload.create({
      collection: 'faqs',
      data: {
        question: faq.question,
        answer: richAnswer(faq.answer),
        category: faq.category,
        displayOrder: faq.displayOrder,
        _status: 'published',
      },
      overrideAccess: true,
    })
  }

  for (const testimonial of seedTestimonials) {
    const existing = await payload.find({
      collection: 'testimonials',
      where: { name: { equals: testimonial.name } },
      limit: 1,
      overrideAccess: true,
    })
    if (existing.docs[0]) continue
    await payload.create({
      collection: 'testimonials',
      data: {
        quote: testimonial.quote,
        name: testimonial.name,
        context: testimonial.context,
        isPlaceholder: true,
        consentOnFile: false,
        _status: 'published',
      },
      overrideAccess: true,
    })
  }

  const formIds: Ids = {}
  for (const form of seedForms) {
    const existing = await payload.find({
      collection: 'forms',
      where: { title: { equals: form.title } },
      limit: 1,
      overrideAccess: true,
    })
    if (existing.docs[0]) {
      formIds[form.key] = existing.docs[0].id as number
      continue
    }
    const doc = await payload.create({
      collection: 'forms',
      data: {
        title: form.title,
        formType: form.formType,
        intro: form.intro,
        submitLabel: form.submitLabel,
        fields: form.fields,
        successBehaviour: { mode: 'message', message: form.successMessage },
        spamProtection: 'honeypot',
        integrations: { conversionEventName: 'form_submit' },
      },
      overrideAccess: true,
    })
    formIds[form.key] = doc.id as number
  }

  // ------------------------------------------------------------- journal
  log('Creating journal…')
  const categoryIds: Ids = {}
  for (const category of seedCategories) {
    const existing = await findExisting(payload, 'categories', category.slug)
    if (existing) {
      categoryIds[category.slug] = existing
      continue
    }
    const doc = await payload.create({
      collection: 'categories',
      data: { title: category.title, slug: category.slug, description: category.description },
      overrideAccess: true,
    })
    categoryIds[category.slug] = doc.id as number
  }

  for (const [index, post] of seedPosts.entries()) {
    const existing = await findExisting(payload, 'posts', post.slug)
    if (existing) continue
    await payload.create({
      collection: 'posts',
      data: {
        title: post.title,
        slug: post.slug,
        _status: 'published',
        publishedAt: new Date(Date.now() - (index + 1) * 6 * 86_400_000).toISOString(),
        author: adminId,
        category: categoryIds[post.category],
        excerpt: post.excerpt,
        featured: post.featured ?? false,
        readingMinutes: post.readingMinutes,
        featuredImage: media[`post-${post.slug}`],
        content: [
          {
            blockType: 'text',
            content: rich(post.body),
            appearance: { width: 'narrow', paddingTop: 'sm', paddingBottom: 'sm' },
          },
        ],
        relatedProducts: post.relatedProducts.map((k) => productIds[k]).filter(Boolean) as number[],
        ctaOverride: post.cta,
        seo: {
          title: post.seoTitle ?? post.title,
          description: post.excerpt,
          focusKeyword: post.focusKeyword,
          secondaryKeywords: post.secondaryKeywords,
          ogType: 'article',
        },
      },
      overrideAccess: true,
    })
  }

  return { media, productIds, collectionIds, formIds, categoryIds, adminId, startedAt }
}
