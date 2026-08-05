import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'
import { rich } from './lexical'
import { seedFaqs, richAnswer } from './data/support'

/**
 * Switches the storefront from GBP to USD.
 *
 *   npx tsx src/seed/migrate-currency.ts
 *
 * The seed is idempotent by slug, so re-running it will not update documents
 * that already exist. This script applies the change to live content instead.
 *
 * ## What is NOT changed: the price numbers
 * Prices are stored in minor units — `6800` was £68.00 and is now $68.00. The
 * integers are untouched, only the currency they are interpreted in. That is
 * almost always what "change the currency" means for a demo catalogue. If you
 * need a genuine FX conversion, multiply `products.price`, `compareAtPrice`,
 * `costPrice`, and every `variants[].price` by your rate — and remember the
 * variant prices are what the product price is derived from.
 */

const log = (m: string) => process.stdout.write(`  ${m}\n`)

const run = async () => {
  process.stdout.write(`\nKINETA — GBP → USD\n${'─'.repeat(46)}\n`)
  const payload = await getPayload({ config })

  // --- Store settings -----------------------------------------------------
  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      commerce: {
        currency: 'USD',
        locale: 'en-US',
        measurementSystem: 'imperial',
        pricesIncludeTax: false, // US prices are quoted pre-tax; tax is added at checkout.
        freeShippingThreshold: 7500, // $75.00
        shippingMessage: 'Free US shipping over $75 · Dispatched within one business day',
        returnsMessage: '30-day returns on unworn items with tags attached',
        lowStockMessage: 'Only a few left',
      },
    },
    overrideAccess: true,
  })
  log('Store settings → USD, en-US, imperial, tax added at checkout')

  // --- Announcement bar ---------------------------------------------------
  await payload.updateGlobal({
    slug: 'announcement-bar',
    data: {
      enabled: true,
      background: 'ink',
      rotationSeconds: 6,
      dismissible: true,
      messages: [
        {
          text: 'Free US shipping over $75',
          link: { type: 'custom', url: '/shipping-and-delivery', label: 'Free US shipping over $75' },
        },
        {
          text: 'New in — the Autumn Layers edit',
          link: { type: 'custom', url: '/collections/recovery', label: 'New in — the Autumn Layers edit' },
        },
        {
          text: '30-day returns, no questions',
          link: { type: 'custom', url: '/returns-and-exchanges', label: '30-day returns, no questions' },
        },
      ],
    },
    overrideAccess: true,
  })
  log('Announcement bar → $75 threshold')

  // --- FAQs ---------------------------------------------------------------
  // Rewritten from the seed source, which is now the USD/US version.
  let faqCount = 0
  for (const faq of seedFaqs) {
    const existing = await payload.find({
      collection: 'faqs',
      where: { category: { equals: faq.category } },
      limit: 50,
      overrideAccess: true,
    })

    // Match on display order within the category — questions themselves may
    // have been reworded (e.g. "Is delivery free?" → "Is shipping free?").
    const match = existing.docs.find((d) => d.displayOrder === faq.displayOrder)
    if (!match) continue

    await payload.update({
      collection: 'faqs',
      id: match.id,
      data: { question: faq.question, answer: richAnswer(faq.answer) },
      overrideAccess: true,
      context: { skipActivityLog: true },
    })
    faqCount += 1
  }
  log(`${faqCount} FAQs rewritten for a US store`)

  // --- Shipping policy page ----------------------------------------------
  const shipping = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'shipping-and-delivery' } },
    limit: 1,
    overrideAccess: true,
  })

  if (shipping.docs[0]) {
    await payload.update({
      collection: 'pages',
      id: shipping.docs[0].id,
      data: {
        layout: [
          {
            blockType: 'text',
            content: rich([
              { h2: 'US shipping' },
              {
                ul: [
                  'Standard — 3–5 business days. Free over $75, otherwise $4.95.',
                  'Expedited — 2 business days, $9.95.',
                  'Next day — order before 2pm ET, $19.95.',
                ],
              },
              { h2: 'International shipping' },
              'Rates and timescales are calculated at checkout by destination.',
              { h2: 'Customs and import duty' },
              'Orders shipped outside the United States may attract import duty and local taxes, which are the responsibility of the recipient and are not included in the price shown.',
              { h2: 'Sales tax' },
              'Sales tax is calculated at checkout based on your shipping address. [PLACEHOLDER: US sales tax is determined per state and, in many states, per locality — economic nexus thresholds differ in every one. This must be configured against real tax rules before trading.]',
              '[PLACEHOLDER] This page is illustrative. Shipping timescales, prices, carrier terms, and duty handling must reflect your actual carrier contracts and be reviewed by a qualified lawyer.',
            ]),
            appearance: { width: 'narrow', paddingTop: 'md', paddingBottom: 'lg' },
          },
        ],
      } as never,
      overrideAccess: true,
      context: { skipActivityLog: true },
    })
    log('Shipping page rewritten (adds a US sales-tax note)')
  }

  process.stdout.write(`${'─'.repeat(46)}\n`)
  process.stdout.write(
    '\n  Prices were NOT converted — 6800 was £68.00 and is now $68.00.\n' +
      '  Run an FX conversion over products.price, compareAtPrice, costPrice,\n' +
      '  and variants[].price if you need real converted figures.\n\n',
  )
  process.exit(0)
}

run().catch((error) => {
  process.stderr.write(`\n${error instanceof Error ? error.stack : String(error)}\n\n`)
  process.exit(1)
})
