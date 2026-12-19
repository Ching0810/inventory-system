/**
 * The backend's limits on a product: ProductRequest (name, category, safety
 * stock), and sp_stock_in (the most stock a product may hold).
 */
export const PRODUCT_LIMITS = {
  NAME_MAX_LENGTH: 100,
  CATEGORY_MAX_LENGTH: 50,
  STOCK_MAX: 1000,
  /** A name or category can't hold < or >: ProductLimits.TEXT_PATTERN. */
  TEXT_PATTERN: /^[^<>]*$/,
} as const

/** No filter: what the list starts with. */
export const EMPTY_PRODUCT_FILTER = { name: '', category: '', status: '' } as const
