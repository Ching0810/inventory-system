import type { StockStatus } from '@/lib/domain/stock/types'

export interface Product {
  id: number
  name: string
  category: string
  quantity: number
  safetyStock: number
  stockStatus: StockStatus
}

/** Every field optional: a blank one doesn't filter. */
export interface ProductFilter {
  name?: string
  category?: string
  status?: StockStatus | ''
}

/** A product to create, or a product's new values. No stock: it changes only by stock in and out. */
export interface ProductInput {
  name: string
  category: string
  safetyStock: number
}
