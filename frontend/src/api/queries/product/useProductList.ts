import { keepPreviousData, useQuery } from '@tanstack/vue-query'
import { computed, type MaybeRefOrGetter, toValue } from 'vue'

import listProducts from '@/api/product/list'
import type { ProductFilter } from '@/api/product/types'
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
    // No meta.errorMessage: the page shows the failure in place of the list,
    // and a message on top would say it twice. The query client still logs it.
  })
}
