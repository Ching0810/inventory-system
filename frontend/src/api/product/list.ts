import type { Product, ProductFilter } from '@/api/product/types'
import { request } from '@/lib/core/http'

/** `signal` lets the caller cancel a search that a newer one has replaced. */
export default function listProducts(
  filter: ProductFilter,
  signal?: AbortSignal,
): Promise<Product[]> {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filter)) {
    const trimmed = value?.trim()
    if (trimmed) params.set(key, trimmed)
  }
  const query = params.toString()
  return request<Product[]>(`/api/products${query ? `?${query}` : ''}`, { signal })
}
