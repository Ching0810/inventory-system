import { useMutation, useQueryClient } from '@tanstack/vue-query'

import createProduct from '@/api/product/create'
import { productKeys } from '@/api/queries/query-keys'

export function useCreateProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createProduct,
    // Returned, so the mutation stays pending until the list shows the new product.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
    meta: { errorMessage: '新增商品失敗，請稍後再試' },
  })
}
