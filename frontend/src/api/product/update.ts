import type { ProductInput } from '@/api/product/types'
import { request } from '@/lib/core/http'

export default function updateProduct(id: number, input: ProductInput): Promise<void> {
  return request(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(input) })
}
