import { request } from '@/api/http'

/** Which way stock moves: as StockTransactionType names it in the backend. */
export type StockTransactionType = 'IN' | 'OUT'

/** One movement of stock: `quantity` is always positive; the call gives the way. */
export interface StockMovement {
  productId: number
  quantity: number
}

/** 409 if the product would then hold more than the stock limit. */
export function stockIn({ productId, quantity }: StockMovement): Promise<void> {
  return request(`/api/products/${productId}/stock-in`, {
    method: 'POST',
    body: JSON.stringify({ quantity }),
  })
}

/** 409 if the product holds less than `quantity`. */
export function stockOut({ productId, quantity }: StockMovement): Promise<void> {
  return request(`/api/products/${productId}/stock-out`, {
    method: 'POST',
    body: JSON.stringify({ quantity }),
  })
}
