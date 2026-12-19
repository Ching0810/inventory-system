import type { StockStatus, StockTransactionType } from '@/lib/domain/stock/types'

/** How each stock status reads on screen: the status filter and the status tag. */
export const STOCK_STATUS_LABEL: Record<StockStatus, string> = {
  NORMAL: '正常',
  LOW: '庫存偏低',
  OUT_OF_STOCK: '缺貨',
}

/** How each way of moving stock reads in the history. */
export const STOCK_TRANSACTION_TYPE_LABEL: Record<StockTransactionType, string> = {
  IN: '入庫',
  OUT: '出庫',
}
