import { useMutation, useQueryClient } from '@tanstack/vue-query'

import type { ProductInput } from '@/api/product/types'
import updateProduct from '@/api/product/update'
import { productKeys } from '@/api/queries/query-keys'
import { isApiError } from '@/lib/core/http'

export function useUpdateProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: ProductInput }) => updateProduct(id, input),
    // On a 404 too: the product was deleted meanwhile, and should leave the list.
    onSettled: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
    meta: {
      errorMessage: (error) =>
        isApiError(error, 404) ? '商品不存在或已被刪除' : '更新商品失敗，請稍後再試',
    },
  })
}
