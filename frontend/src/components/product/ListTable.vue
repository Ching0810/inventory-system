<script setup lang="ts">
import { ElButton, ElTable, ElTableColumn, vLoading } from 'element-plus'
import { computed } from 'vue'

import type { Product } from '@/api/products'
import StatusTag from '@/components/product/StatusTag.vue'
import LoadError from '@/components/ui/LoadError.vue'
import TableSkeleton from '@/components/ui/TableSkeleton.vue'
import { useIsMobile } from '@/composables/useIsMobile'
import type { StockTransactionType } from '@/lib/domain/stock/types'

// The list as the query holds it: undefined until one has loaded.
defineProps<{ products: Product[] | undefined; fetching: boolean; failed: boolean }>()

// What the row buttons ask for, or on a phone the row tapped; the page opens
// the dialogs (or the action drawer).
const emit = defineEmits<{
  retry: []
  select: [product: Product]
  stock: [product: Product, type: StockTransactionType]
  edit: [product: Product]
  delete: [product: Product]
}>()

// On a phone the table shows name, stock and status, narrow enough for the
// screen; the rest, and the actions, are in the drawer a tapped row opens.
// The three share the width by their minimums (wide enough for each header
// on one line), so no one column takes all the room.
const isMobile = useIsMobile()
const MOBILE_MIN_WIDTH = { name: 100, quantity: 88, status: 96 }

// The table's columns below, as the skeleton lays them out.
const SKELETON_COLUMNS = {
  desktop: ['80px', 'minmax(160px, 4fr)', 'minmax(120px, 3fr)', '110px', '110px', '120px', '220px'],
  mobile: ['minmax(100px, 25fr)', 'minmax(88px, 22fr)', 'minmax(96px, 24fr)'],
}
const skeletonColumns = computed(() => SKELETON_COLUMNS[isMobile.value ? 'mobile' : 'desktop'])

const selectRow = (row: unknown) => {
  if (isMobile.value) emit('select', productOf(row))
}

// Element Plus types a column slot's row loosely, not by the table's data.
const productOf = (row: unknown) => row as Product
</script>

<template>
  <!-- A failed load shows the error rather than an empty table, which would
       read as "no products". -->
  <LoadError v-if="failed && !fetching" @retry="emit('retry')" />
  <!-- Nothing to show yet: the first load, or a retry when no list has
       loaded before. Otherwise the last list stays, masked, while loading. -->
  <TableSkeleton v-else-if="!products" :columns="skeletonColumns" />
  <ElTable
    v-else
    v-loading="fetching"
    :data="products"
    row-key="id"
    border
    :class="{ tappable: isMobile }"
    @row-click="selectRow"
  >
    <ElTableColumn v-if="!isMobile" prop="id" label="編號" width="80" align="right" />
    <ElTableColumn
      prop="name"
      label="商品名稱"
      :min-width="isMobile ? MOBILE_MIN_WIDTH.name : 160"
    />
    <ElTableColumn v-if="!isMobile" prop="category" label="分類" min-width="120" />
    <ElTableColumn
      prop="quantity"
      label="目前庫存"
      :width="isMobile ? undefined : 110"
      :min-width="isMobile ? MOBILE_MIN_WIDTH.quantity : undefined"
      align="right"
    />
    <ElTableColumn v-if="!isMobile" prop="safetyStock" label="安全庫存" width="110" align="right" />
    <ElTableColumn
      label="庫存狀態"
      :width="isMobile ? undefined : 120"
      :min-width="isMobile ? MOBILE_MIN_WIDTH.status : undefined"
      align="center"
    >
      <template #default="{ row }">
        <StatusTag :status="row.stockStatus" />
      </template>
    </ElTableColumn>
    <ElTableColumn v-if="!isMobile" label="操作" width="220" align="center">
      <template #default="{ row }">
        <ElButton link type="primary" @click="emit('stock', productOf(row), 'IN')">入庫</ElButton>
        <ElButton link type="primary" @click="emit('stock', productOf(row), 'OUT')">出庫</ElButton>
        <ElButton link type="primary" @click="emit('edit', productOf(row))">編輯</ElButton>
        <ElButton link type="danger" @click="emit('delete', productOf(row))">刪除</ElButton>
      </template>
    </ElTableColumn>
  </ElTable>
</template>

<style scoped>
.tappable :deep(.el-table__row) {
  cursor: pointer;
}
</style>
