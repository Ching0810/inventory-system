<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'
import { hashKey } from '@tanstack/vue-query'
import { ElButton, ElCard } from 'element-plus'
import { reactive, ref } from 'vue'

import type { Product, ProductFilter } from '@/api/product/types'
import { useProductList } from '@/api/queries/product/useProductList'
import ActionDrawer from '@/components/product/ActionDrawer.vue'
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
// On a phone, the drawer a tapped row opens, to choose what to do with it.
const actionDrawer = reactive({ open: false, product: null as Product | null })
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

const openActionDrawer = (product: Product) => {
  Object.assign(actionDrawer, { open: true, product })
}

// The action drawer closes itself; it only says what was chosen, for its product.
const chosenProduct = () => actionDrawer.product as Product
</script>

<template>
  <ElCard shadow="never" class="filter">
    <FilterForm @search="search" />
  </ElCard>

  <ElCard shadow="never" class="list">
    <ListTable
      :products="products"
      :fetching="isFetching"
      :failed="isError"
      @retry="refetch()"
      @select="openActionDrawer"
      @stock="openStockDialog"
      @edit="openFormDialog"
      @delete="openDeleteDialog"
    />
  </ElCard>

  <!-- Stays in the corner however far the list scrolls. Icon only, so it is
       named for screen readers. -->
  <ElButton
    type="primary"
    circle
    :icon="Plus"
    aria-label="新增商品"
    class="add"
    @click="openFormDialog(null)"
  />

  <ActionDrawer
    v-model:open="actionDrawer.open"
    :product="actionDrawer.product"
    @stock="(type) => openStockDialog(chosenProduct(), type)"
    @edit="openFormDialog(chosenProduct())"
    @delete="openDeleteDialog(chosenProduct())"
  />
  <FormDialog v-model:open="formDialog.open" :product="formDialog.product" />
  <DeleteDialog v-model:open="deleteDialog.open" :product="deleteDialog.product" />
  <StockDialog
    v-model:open="stockDialog.open"
    :type="stockDialog.type"
    :product="stockDialog.product"
  />
</template>

<style scoped>
.filter {
  margin-bottom: 16px;
}

/* Room below the list, so the add button never covers its last row. */
.list {
  margin-bottom: 72px;
}

.add {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 10;
  width: 56px;
  height: 56px;
  font-size: 24px;
  box-shadow: var(--el-box-shadow);
}
</style>
