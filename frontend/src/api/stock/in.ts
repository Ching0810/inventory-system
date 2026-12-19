import type { StockMovement } from '@/api/stock/types'
import { request } from '@/lib/core/http'

/** 409 if the product would then hold more than the stock limit. */
export default function stockIn({ productId, quantity }: StockMovement): Promise<void> {
  return request(`/api/products/${productId}/stock-in`, {
    method: 'POST',
    body: JSON.stringify({ quantity }),
  })
}
