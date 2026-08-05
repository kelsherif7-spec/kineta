import React from 'react'
import { isBlockVisible } from '@/lib/blocks'

import { HeroBannerBlock, SplitHeroBlock, VideoHeroBlock, PromoBannerBlock } from './HeroBlocks'
import {
  FeaturedProductsBlock,
  ProductCarouselBlock,
  CollectionGridBlock,
  CategoryTilesBlock,
  ShopTheLookBlock,
  LookbookBlock,
  ComparisonTableBlock,
  SizeGuideBlock,
  FitGuideBlock,
} from './CommerceBlocks'
import {
  RichTextBlockView,
  ImageTextBlock,
  MultiColumnBlock,
  BrandStoryBlock,
  ProductBenefitsBlock,
  TechnologySectionBlock,
  SustainabilitySectionBlock,
  StatisticsBlock,
  CallToActionBlock,
  SpacerBlock,
  DividerBlock,
  CustomHtmlBlock,
} from './ContentBlocks'
import {
  TestimonialsBlock,
  ReviewsBlockView,
  LifestyleGalleryBlock,
  UgcGalleryBlock,
  PeopleSectionBlock,
  PressLogosBlock,
  SocialFeedBlock,
} from './SocialBlocks'
import {
  NewsletterSignupBlock,
  FaqAccordionBlock,
  CountdownTimerBlock,
  PromotionalOfferBlock,
  BlogPreviewBlock,
  ContactFormBlockView,
  StoreLocatorBlock,
} from './MarketingBlocks'

/**
 * Maps a block's `blockType` to its renderer.
 *
 * Kept as a plain lookup rather than a switch so that adding a block is one
 * line here and one line in `src/blocks/index.ts` — the two lists are the only
 * places a new section has to be registered.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- heterogeneous block union
type BlockComponent = React.FC<any>

const COMPONENTS: Record<string, BlockComponent> = {
  hero: HeroBannerBlock,
  split: SplitHeroBlock,
  video: VideoHeroBlock,
  promo: PromoBannerBlock,

  products: FeaturedProductsBlock,
  carousel: ProductCarouselBlock,
  collGrid: CollectionGridBlock,
  tiles: CategoryTilesBlock,
  theLook: ShopTheLookBlock,
  lookbook: LookbookBlock,
  compare: ComparisonTableBlock,
  sizeGuide: SizeGuideBlock,
  fitGuide: FitGuideBlock,

  text: RichTextBlockView,
  imgText: ImageTextBlock,
  columns: MultiColumnBlock,
  story: BrandStoryBlock,
  benefits: ProductBenefitsBlock,
  tech: TechnologySectionBlock,
  impact: SustainabilitySectionBlock,
  stats: StatisticsBlock,
  cta: CallToActionBlock,
  spacer: SpacerBlock,
  divider: DividerBlock,
  html: CustomHtmlBlock,

  quotes: TestimonialsBlock,
  reviews: ReviewsBlockView,
  gallery: LifestyleGalleryBlock,
  ugc: UgcGalleryBlock,
  people: PeopleSectionBlock,
  logos: PressLogosBlock,
  social: SocialFeedBlock,

  signup: NewsletterSignupBlock,
  faq: FaqAccordionBlock,
  countdown: CountdownTimerBlock,
  offer: PromotionalOfferBlock,
  journal: BlogPreviewBlock,
  form: ContactFormBlockView,
  stores: StoreLocatorBlock,
}

type LayoutBlock = { blockType?: string; id?: string; [key: string]: unknown }

export const RenderBlocks: React.FC<{
  blocks?: LayoutBlock[] | null
  /** Passed through to blocks that need page context, e.g. reviews on a product. */
  context?: { productId?: string | number }
}> = ({ blocks, context }) => {
  if (!blocks?.length) return null

  // Evaluated once per render so every scheduled block on the page agrees on
  // what "now" is.
  const now = new Date()

  return (
    <>
      {blocks.map((block, index) => {
        if (!block.blockType) return null

        // Scheduling and the hide toggle are resolved here rather than in each
        // component — a block that opted out of the check would silently leak.
        if (!isBlockVisible(block.visibility as never, now)) return null

        const Component = COMPONENTS[block.blockType]

        if (!Component) {
          // An unknown block means the content outlived its renderer. Fail
          // silently in production rather than crashing the page; make it
          // loud in development so it gets fixed.
          if (process.env.NODE_ENV === 'development') {
            return (
              <div
                key={block.id ?? index}
                className="container-page my-4 border-2 border-dashed border-[var(--colour-error)] p-4 text-sm"
              >
                No renderer registered for block type <code>{block.blockType}</code>. Add it to
                <code> src/components/blocks/RenderBlocks.tsx</code>.
              </div>
            )
          }
          return null
        }

        return <Component key={block.id ?? `${block.blockType}-${index}`} block={block} {...context} />
      })}
    </>
  )
}
