import { useMutation, useQueryClient } from '@tanstack/vue-query'

import deleteProduct from '@/api/product/delete'
import { productKeys } from '@/api/queries/query-keys'
import { isApiError } from '@/lib/core/http'

export function useDeleteProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteProduct,
    // On a 404 too: the product was deleted meanwhile, and should leave the list.
    onSettled: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
    meta: {
      errorMessage: (error) =>
        isApiError(error, 404) ? '商品不存在或已被刪除' : '刪除商品失敗，請稍後再試',
    },
  })
}
