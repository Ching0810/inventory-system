import type { ProductFilter } from '@/api/product/types'

/**
 * Every query key in one place, so a write can mark stale exactly what it
 * changed: `productKeys.all` covers every product list, whatever its filter.
 */
export const productKeys = {
  all: ['products'] as const,
  list: (filter: ProductFilter) => [...productKeys.all, 'list', filter] as const,
}

export const stockTransactionKeys = {
  all: ['stock-transactions'] as const,
}
