import { useQuery } from '@tanstack/vue-query'

import { stockTransactionKeys } from '@/api/queries/query-keys'
import listStockTransactions from '@/api/stock/transaction-list'

/**
 * The stock history. Fetched afresh each time its page opens (TanStack's
 * default for data already stale), so stock moved on the products page shows.
 */
export function useStockTransactionList() {
  return useQuery({
    queryKey: stockTransactionKeys.all,
    queryFn: ({ signal }) => listStockTransactions(signal),
    // No meta.errorMessage: the page shows the failure in place of the list.
  })
}
