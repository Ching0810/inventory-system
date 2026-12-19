import { PRODUCT_LIMITS } from '@/lib/domain/product/constants'
import type { StockTransactionType } from '@/lib/domain/stock/types'

/**
 * Why moving `quantity` units of a product holding `stock` would be refused,
 * by the same rules as sp_stock_out (no more than in stock) and sp_stock_in
 * (no more than the stock limit in all); '' if it would not be.
 */
export const getStockLimitError = (type: StockTransactionType, stock: number, quantity: number) => {
  if (type === 'OUT' && quantity > stock) return `庫存不足，目前庫存為 ${stock}`
  const room = PRODUCT_LIMITS.STOCK_MAX - stock
  if (type === 'IN' && quantity > room) {
    return `入庫後將超過庫存上限 ${PRODUCT_LIMITS.STOCK_MAX}，最多可再入庫 ${room}`
  }
  return ''
}
