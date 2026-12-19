<script setup lang="ts">
import { hashKey } from '@tanstack/vue-query'
import { ElButton, ElCard } from 'element-plus'
import { computed, reactive, ref } from 'vue'

import type { Product, ProductFilter } from '@/api/products'
import { useProductList } from '@/api/queries/useProductList'
import DeleteDialog from '@/components/product/DeleteDialog.vue'
import FilterForm from '@/components/product/FilterForm.vue'
import FormDialog from '@/components/product/FormDialog.vue'
import ListTable from '@/components/product/ListTable.vue'
import StockDialog from '@/components/product/StockDialog.vue'
import { EMPTY_PRODUCT_FILTER } from '@/lib/domain/product/constants'
import type { StockTransactionType } from '@/lib/domain/stock/types'

// What was last searched for; FilterForm holds what the inputs hold.
const appliedFilter = ref<ProductFilter>({ ...EMPTY_PRODUCT_FILTER })

const { data: products, isError, isFetching, refetch } = useProductList(appliedFilter)

const search = (filter: ProductFilter) => {
  // The same search again is the same query, which wouldn't fetch: fetch it
  // anew, as searching again means wanting the latest stock.
  if (hashKey([filter]) === hashKey([appliedFilter.value])) return refetch()
  appliedFilter.value = filter
}

// The dialogs: this page decides when each opens and for which product.
// The product is kept after closing, so the text doesn't blank while the
// dialog fades out.
const formDialog = reactive({ open: false, product: null as Product | null })
const deleteDialog = reactive({ open: false, product: null as Product | null })
const stockDialog = reactive({
  open: false,
  type: 'IN' as StockTransactionType,
  product: null as Product | null,
})

const openFormDialog = (product: Product | null) => {
  Object.assign(formDialog, { open: true, product })
}

const openDeleteDialog = (product: Product) => {
  Object.assign(deleteDialog, { open: true, product })
}

const openStockDialog = (product: Product, type: StockTransactionType) => {
  Object.assign(stockDialog, { open: true, product, type })
}

// The stock dialog checks quantities against the product's stock: it gets
// the row as the list holds it now, so a list fetched again (after a refused
// movement, say) gives it the new stock. The row as opened stands in if the
// product has left the list.
const stockProduct = computed(
  () => products.value?.find(({ id }) => id === stockDialog.product?.id) ?? stockDialog.product,
)
</script>

<template>
  <ElCard shadow="never">
    <FilterForm @search="search" />

    <div class="toolbar">
      <ElButton type="primary" @click="openFormDialog(null)">新增商品</ElButton>
    </div>

    <ListTable
      :products="products"
      :fetching="isFetching"
      :failed="isError"
      @retry="refetch()"
      @stock="openStockDialog"
      @edit="openFormDialog"
      @delete="openDeleteDialog"
    />
  </ElCard>

  <FormDialog v-model:open="formDialog.open" :product="formDialog.product" />
  <DeleteDialog v-model:open="deleteDialog.open" :product="deleteDialog.product" />
  <StockDialog v-model:open="stockDialog.open" :type="stockDialog.type" :product="stockProduct" />
</template>

<style scoped>
.toolbar {
  margin-bottom: 12px;
}
</style>
