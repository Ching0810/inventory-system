import type { ProductInput } from '@/api/product/types'
import { request } from '@/lib/core/http'

export default function createProduct(input: ProductInput): Promise<{ id: number }> {
  return request('/api/products', { method: 'POST', body: JSON.stringify(input) })
}
