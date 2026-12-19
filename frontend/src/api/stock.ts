import { request } from '@/lib/core/http'
import type { StockTransactionType } from '@/lib/domain/stock/types'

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

/** One movement in the history, with its product's name (a deleted product's too). */
export interface StockTransaction {
  id: number
  productId: number
  productName: string
  type: StockTransactionType
  quantity: number
  /** ISO 8601, in UTC. */
  createdAt: string
}

/** Every product's movements, newest first. */
export function listStockTransactions(signal?: AbortSignal): Promise<StockTransaction[]> {
  return request<StockTransaction[]>('/api/stock-transactions', { signal })
}
