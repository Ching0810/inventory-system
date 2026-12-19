import { request } from '@/lib/core/http'

/** Soft delete: the product leaves the list, its stock history stays. */
export default function deleteProduct(id: number): Promise<void> {
  return request(`/api/products/${id}`, { method: 'DELETE' })
}
