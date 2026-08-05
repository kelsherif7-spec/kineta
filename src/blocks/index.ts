import type { Block } from 'payload'
import { HeroBanner, SplitHero, VideoHero, PromoBanner } from './hero'
import {
  FeaturedProducts,
  ProductCarousel,
  CollectionGrid,
  CategoryTiles,
  ShopTheLook,
  Lookbook,
  ComparisonTable,
  SizeGuide,
  FitGuide,
} from './commerce'
import {
  RichTextBlock,
  ImageText,
  MultiColumn,
  BrandStory,
  ProductBenefits,
  TechnologySection,
  SustainabilitySection,
  Statistics,
  CallToAction,
  Spacer,
  Divider,
  CustomHtml,
} from './content'
import {
  Testimonials,
  ReviewsBlock,
  LifestyleGallery,
  UgcGallery,
  PeopleSection,
  PressLogos,
  SocialFeed,
} from './social'
import {
  NewsletterSignup,
  FaqAccordion,
  CountdownTimer,
  PromotionalOffer,
  BlogPreview,
  ContactFormBlock,
  StoreLocator,
} from './marketing'

/**
 * The page-builder palette.
 *
 * Order matters — it is the order editors see in the "Add section" menu, so the
 * blocks are grouped by how often they get reached for rather than
 * alphabetically. Adding a block here makes it available on every page type
 * that uses `layoutField()`.
 *
 * Block slugs are deliberately short — see the note at the top of each block
 * file. They are database identifiers; renaming one orphans existing content.
 */
export const allBlocks: Block[] = [
  // Openers
  HeroBanner,
  SplitHero,
  VideoHero,
  PromoBanner,

  // Selling
  FeaturedProducts,
  ProductCarousel,
  CollectionGrid,
  CategoryTiles,
  ShopTheLook,
  Lookbook,

  // Telling
  RichTextBlock,
  ImageText,
  MultiColumn,
  BrandStory,
  ProductBenefits,
  TechnologySection,
  SustainabilitySection,
  Statistics,

  // Proof
  Testimonials,
  ReviewsBlock,
  LifestyleGallery,
  UgcGallery,
  PeopleSection,
  PressLogos,
  SocialFeed,

  // Converting
  NewsletterSignup,
  PromotionalOffer,
  CountdownTimer,
  CallToAction,
  BlogPreview,
  ContactFormBlock,

  // Guidance
  SizeGuide,
  FitGuide,
  ComparisonTable,
  FaqAccordion,
  StoreLocator,

  // Structure
  Spacer,
  Divider,
  CustomHtml,
]

/** Blocks offered inside a blog post body — a deliberately smaller set. */
export const postBlocks: Block[] = [
  RichTextBlock,
  ImageText,
  MultiColumn,
  LifestyleGallery,
  FeaturedProducts,
  ProductCarousel,
  Statistics,
  CallToAction,
  NewsletterSignup,
  FaqAccordion,
  Divider,
  Spacer,
]

export {
  HeroBanner,
  SplitHero,
  VideoHero,
  PromoBanner,
  FeaturedProducts,
  ProductCarousel,
  CollectionGrid,
  CategoryTiles,
  ShopTheLook,
  Lookbook,
  ComparisonTable,
  SizeGuide,
  FitGuide,
  RichTextBlock,
  ImageText,
  MultiColumn,
  BrandStory,
  ProductBenefits,
  TechnologySection,
  SustainabilitySection,
  Statistics,
  CallToAction,
  Spacer,
  Divider,
  CustomHtml,
  Testimonials,
  ReviewsBlock,
  LifestyleGallery,
  UgcGallery,
  PeopleSection,
  PressLogos,
  SocialFeed,
  NewsletterSignup,
  FaqAccordion,
  CountdownTimer,
  PromotionalOffer,
  BlogPreview,
  ContactFormBlock,
  StoreLocator,
}
