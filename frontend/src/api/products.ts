import { request } from '@/api/http'

/** As the backend computes it: 0 is out of stock, at or below the safety stock is low. */
export type StockStatus = 'NORMAL' | 'LOW' | 'OUT_OF_STOCK'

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

/** `signal` lets the caller cancel a search that a newer one has replaced. */
export function listProducts(filter: ProductFilter, signal?: AbortSignal): Promise<Product[]> {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filter)) {
    const trimmed = value?.trim()
    if (trimmed) params.set(key, trimmed)
  }
  const query = params.toString()
  return request<Product[]>(`/api/products${query ? `?${query}` : ''}`, { signal })
}
