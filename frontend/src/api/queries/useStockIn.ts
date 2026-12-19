import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { productKeys } from '@/api/queries/query-keys'
import { stockIn } from '@/api/stock'
import { isApiError } from '@/lib/core/http'

export function useStockIn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: stockIn,
    // On a 404 or 409 too: the product was deleted, or its stock changed,
    // meanwhile; the list should show what it is now.
    onSettled: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
    meta: {
      errorMessage: (error) => {
        if (isApiError(error, 404)) return '商品不存在或已被刪除'
        if (isApiError(error, 409)) return '入庫後將超過庫存上限，請確認目前庫存'
        return '入庫失敗，請稍後再試'
      },
    },
  })
}
