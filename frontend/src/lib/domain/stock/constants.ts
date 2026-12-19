import type { StockStatus } from '@/lib/domain/stock/types'

/** How each stock status reads on screen: the status filter and the status tag. */
export const STOCK_STATUS_LABEL: Record<StockStatus, string> = {
  NORMAL: '正常',
  LOW: '庫存偏低',
  OUT_OF_STOCK: '缺貨',
}
