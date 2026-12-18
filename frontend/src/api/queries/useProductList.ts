import { keepPreviousData, useQuery } from '@tanstack/vue-query'
import { computed, type MaybeRefOrGetter, toValue } from 'vue'

import { listProducts, type ProductFilter } from '@/api/products'
import { productKeys } from '@/api/queries/query-keys'

/**
 * The product list for a filter, fetched again whenever the filter changes.
 *
 * Each filter is its own query: a newer one cancels the older one's request,
 * so a slow answer to an older search can't overwrite a newer one.
 */
export function useProductList(filter: MaybeRefOrGetter<ProductFilter>) {
  return useQuery({
    queryKey: computed(() => productKeys.list(toValue(filter))),
    queryFn: ({ signal }) => listProducts(toValue(filter), signal),
    // Keeps the last rows on screen while a new search loads.
    placeholderData: keepPreviousData,
    meta: { errorMessage: '商品清單載入失敗，請稍後再試' },
  })
}
