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

/** A product to create, or a product's new values. No stock: it changes only by stock in and out. */
export interface ProductInput {
  name: string
  category: string
  safetyStock: number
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

export function createProduct(input: ProductInput): Promise<{ id: number }> {
  return request('/api/products', { method: 'POST', body: JSON.stringify(input) })
}

export function updateProduct(id: number, input: ProductInput): Promise<void> {
  return request(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(input) })
}

/** Soft delete: the product leaves the list, its stock history stays. */
export function deleteProduct(id: number): Promise<void> {
  return request(`/api/products/${id}`, { method: 'DELETE' })
}
