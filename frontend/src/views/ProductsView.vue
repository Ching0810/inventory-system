<script setup lang="ts">
import { hashKey } from '@tanstack/vue-query'
import {
  ElButton,
  ElCard,
  ElForm,
  ElFormItem,
  ElInput,
  ElOption,
  ElSelect,
  ElTable,
  ElTableColumn,
  vLoading,
} from 'element-plus'
import { computed, reactive, ref } from 'vue'

import type { Product, ProductFilter } from '@/api/products'
import { useProductList } from '@/api/queries/useProductList'
import type { StockTransactionType } from '@/api/stock'
import LoadError from '@/components/LoadError.vue'
import DeleteDialog from '@/components/product/DeleteDialog.vue'
import FormDialog from '@/components/product/FormDialog.vue'
import StockDialog from '@/components/product/StockDialog.vue'
import TableSkeleton from '@/components/product/TableSkeleton.vue'
import StockStatusTag from '@/components/StockStatusTag.vue'
import { STOCK_STATUS_LABEL } from '@/constants/stock-status'

const EMPTY_FILTER: Required<ProductFilter> = { name: '', category: '', status: '' }

// What the inputs hold, and what was last searched for: typing alone doesn't search.
const filter = reactive({ ...EMPTY_FILTER })
const appliedFilter = ref({ ...EMPTY_FILTER })

const { data: products, isError, isFetching, refetch } = useProductList(appliedFilter)

const search = () => {
  const next = { ...filter }
  // The same search again is the same query, which wouldn't fetch: fetch it
  // anew, as searching again means wanting the latest stock.
  if (hashKey([next]) === hashKey([appliedFilter.value])) return refetch()
  appliedFilter.value = next
}

const resetFilter = () => {
  Object.assign(filter, EMPTY_FILTER)
  search()
}

// Element Plus types a column slot's row loosely, not by the table's data.
const productOf = (row: unknown) => row as Product

// The dialogs: this page decides when each opens and for which product.
// The product is kept after closing, so the text doesn't blank while the
// dialog fades out.
const formDialog = reactive<{ open: boolean; product: Product | null }>({
  open: false,
  product: null,
})
const deleteDialog = reactive<{ open: boolean; product: Product | null }>({
  open: false,
  product: null,
})

const openFormDialog = (product: Product | null) => {
  formDialog.product = product
  formDialog.open = true
}

const openDeleteDialog = (product: Product) => {
  deleteDialog.product = product
  deleteDialog.open = true
}

const stockDialog = reactive<{
  open: boolean
  type: StockTransactionType
  product: Product | null
}>({ open: false, type: 'IN', product: null })

const openStockDialog = (product: Product, type: StockTransactionType) => {
  stockDialog.product = product
  stockDialog.type = type
  stockDialog.open = true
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
    <ElForm inline @submit.prevent="search">
      <ElFormItem label="商品名稱">
        <ElInput v-model="filter.name" placeholder="輸入部分名稱" clearable />
      </ElFormItem>
      <ElFormItem label="分類">
        <ElInput v-model="filter.category" placeholder="輸入部分分類" clearable />
      </ElFormItem>
      <ElFormItem label="庫存狀態">
        <ElSelect v-model="filter.status" placeholder="全部" clearable class="status-select">
          <ElOption
            v-for="(label, value) in STOCK_STATUS_LABEL"
            :key="value"
            :label="label"
            :value="value"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem>
        <ElButton type="primary" native-type="submit">查詢</ElButton>
        <ElButton @click="resetFilter">重設</ElButton>
      </ElFormItem>
    </ElForm>

    <div class="toolbar">
      <ElButton type="primary" @click="openFormDialog(null)">新增商品</ElButton>
    </div>

    <!-- A failed load shows the error rather than an empty table, which would
         read as "no products". -->
    <LoadError v-if="isError && !isFetching" @retry="refetch()" />
    <!-- Nothing to show yet: the first load, or a retry when no list has
         loaded before. Otherwise the last list stays, masked, while loading. -->
    <TableSkeleton v-else-if="!products" />
    <ElTable v-else v-loading="isFetching" :data="products" row-key="id" border>
      <ElTableColumn prop="id" label="編號" width="80" align="right" />
      <ElTableColumn prop="name" label="商品名稱" min-width="160" />
      <ElTableColumn prop="category" label="分類" min-width="120" />
      <ElTableColumn prop="quantity" label="目前庫存" width="110" align="right" />
      <ElTableColumn prop="safetyStock" label="安全庫存" width="110" align="right" />
      <ElTableColumn label="庫存狀態" width="120" align="center">
        <template #default="{ row }">
          <StockStatusTag :status="row.stockStatus" />
        </template>
      </ElTableColumn>
      <ElTableColumn label="操作" width="220" align="center">
        <template #default="{ row }">
          <ElButton link type="primary" @click="openStockDialog(productOf(row), 'IN')"
            >入庫</ElButton
          >
          <ElButton link type="primary" @click="openStockDialog(productOf(row), 'OUT')"
            >出庫</ElButton
          >
          <ElButton link type="primary" @click="openFormDialog(productOf(row))">編輯</ElButton>
          <ElButton link type="danger" @click="openDeleteDialog(productOf(row))">刪除</ElButton>
        </template>
      </ElTableColumn>
    </ElTable>
  </ElCard>

  <FormDialog v-model:open="formDialog.open" :product="formDialog.product" />
  <DeleteDialog v-model:open="deleteDialog.open" :product="deleteDialog.product" />
  <StockDialog v-model:open="stockDialog.open" :type="stockDialog.type" :product="stockProduct" />
</template>

<style scoped>
.status-select {
  width: 140px;
}

.toolbar {
  margin-bottom: 12px;
}
</style>
