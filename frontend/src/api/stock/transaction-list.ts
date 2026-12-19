import type { StockTransaction } from '@/api/stock/types'
import { request } from '@/lib/core/http'

/** Every product's movements, newest first. */
export default function listStockTransactions(signal?: AbortSignal): Promise<StockTransaction[]> {
  return request<StockTransaction[]>('/api/stock-transactions', { signal })
}
