import type { StockTransactionType } from '@/lib/domain/stock/types'

/** One movement of stock: `quantity` is always positive; the call gives the way. */
export interface StockMovement {
  productId: number
  quantity: number
}

/** One movement in the history, with its product's name (a deleted product's too). */
export interface StockTransaction {
  id: number
  productId: number
  productName: string
  /** The product was deleted after this movement: it is gone from the list. */
  productDeleted: boolean
  type: StockTransactionType
  quantity: number
  /** ISO 8601, in UTC. */
  createdAt: string
}
