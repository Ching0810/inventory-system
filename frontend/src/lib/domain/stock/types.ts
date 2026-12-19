/** As the backend computes it: 0 is out of stock, at or below the safety stock is low. */
export type StockStatus = 'NORMAL' | 'LOW' | 'OUT_OF_STOCK'

/** Which way stock moves: as StockTransactionType names it in the backend. */
export type StockTransactionType = 'IN' | 'OUT'
