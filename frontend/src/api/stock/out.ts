import type { StockMovement } from '@/api/stock/types'
import { request } from '@/lib/core/http'

/** 409 if the product holds less than `quantity`. */
export default function stockOut({ productId, quantity }: StockMovement): Promise<void> {
  return request(`/api/products/${productId}/stock-out`, {
    method: 'POST',
    body: JSON.stringify({ quantity }),
  })
}
