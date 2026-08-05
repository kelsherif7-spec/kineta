/**
 * Analytics data layer.
 *
 * ## Naming convention
 * `snake_case`, present tense, `object_action` — matching GA4's own reserved
 * event names wherever one exists (`view_item`, `add_to_cart`, `purchase`) so
 * that GA4's built-in reports and the standard e-commerce funnel work without
 * custom configuration. Bespoke names are only introduced where GA4 has no
 * equivalent (`filter_apply`, `size_select`).
 *
 * ## Why a data layer rather than direct vendor calls
 * Every event is pushed to `window.dataLayer`. Whether that reaches GA4, Meta,
 * or nothing at all is decided by the tag manager and by consent — the
 * application never needs to know which vendors are installed. Adding TikTok
 * later is a change in the CMS, not in this file.
 *
 * ## Consent
 * `push()` is a no-op until the visitor has accepted the `analytics` category.
 * Events raised before consent are dropped, not queued — replaying a user's
 * pre-consent browsing the moment they click accept is exactly what consent is
 * meant to prevent.
 */

export const ANALYTICS_EVENTS = {
  // Ecommerce — GA4 reserved names
  viewItem: 'view_item',
  viewItemList: 'view_item_list',
  selectItem: 'select_item',
  addToCart: 'add_to_cart',
  removeFromCart: 'remove_from_cart',
  viewCart: 'view_cart',
  beginCheckout: 'begin_checkout',
  addShippingInfo: 'add_shipping_info',
  addPaymentInfo: 'add_payment_info',
  purchase: 'purchase',
  refund: 'refund',
  addToWishlist: 'add_to_wishlist',
  viewPromotion: 'view_promotion',
  selectPromotion: 'select_promotion',
  search: 'search',
  signUp: 'sign_up',

  // KINETA-specific
  filterApply: 'filter_apply',
  filterClear: 'filter_clear',
  sortChange: 'sort_change',
  sizeSelect: 'size_select',
  colourSelect: 'colour_select',
  sizeGuideOpen: 'size_guide_open',
  videoPlay: 'video_play',
  blogView: 'blog_view',
  formSubmit: 'form_submit',
  newsletterSignup: 'newsletter_signup',
  discountApplied: 'discount_applied',
  restockRequest: 'restock_request',
} as const

export type AnalyticsEvent = (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS]

export type ItemPayload = {
  item_id: string
  item_name: string
  item_brand?: string
  item_category?: string
  item_category2?: string
  item_variant?: string
  price: number
  quantity?: number
  index?: number
}

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>
    __kinetaConsent?: Record<string, boolean>
  }
}

const hasAnalyticsConsent = (): boolean => {
  if (typeof window === 'undefined') return false
  return window.__kinetaConsent?.analytics === true
}

export const push = (event: AnalyticsEvent, payload: Record<string, unknown> = {}): void => {
  if (typeof window === 'undefined') return
  if (!hasAnalyticsConsent()) return

  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({
    event,
    // GA4 expects ecommerce payloads nested; flat custom params sit alongside.
    ...payload,
    _timestamp: Date.now(),
  })
}

/** Clears the previous ecommerce object so GA4 does not merge two events. */
export const pushEcommerce = (
  event: AnalyticsEvent,
  ecommerce: Record<string, unknown>,
): void => {
  if (typeof window === 'undefined') return
  if (!hasAnalyticsConsent()) return
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ ecommerce: null })
  window.dataLayer.push({ event, ecommerce })
}

/** Build a GA4 item from a product + selected variant. */
export const toItem = (
  product: {
    id: string | number
    title: string
    category?: string | null
    gender?: string | null
    price: number
  },
  variant?: { sku?: string | null; colour?: string | null; size?: string | null; price?: number },
  index?: number,
): ItemPayload => ({
  item_id: variant?.sku ?? String(product.id),
  item_name: product.title,
  item_brand: 'KINETA',
  item_category: product.category ?? undefined,
  item_category2: product.gender ?? undefined,
  item_variant:
    variant?.colour && variant?.size ? `${variant.colour} / ${variant.size}` : undefined,
  price: (variant?.price ?? product.price) / 100,
  quantity: 1,
  ...(typeof index === 'number' ? { index } : {}),
})
