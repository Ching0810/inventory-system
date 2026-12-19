<script setup lang="ts">
import { ElButton, ElTable, ElTableColumn, vLoading } from 'element-plus'

import type { Product } from '@/api/products'
import StatusTag from '@/components/product/StatusTag.vue'
import LoadError from '@/components/ui/LoadError.vue'
import TableSkeleton from '@/components/ui/TableSkeleton.vue'
import type { StockTransactionType } from '@/lib/domain/stock/types'

// The list as the query holds it: undefined until one has loaded.
defineProps<{ products: Product[] | undefined; fetching: boolean; failed: boolean }>()

// What the row buttons ask for; the page opens the dialogs.
const emit = defineEmits<{
  retry: []
  stock: [product: Product, type: StockTransactionType]
  edit: [product: Product]
  delete: [product: Product]
}>()

// The table's columns below, as the skeleton lays them out.
const SKELETON_COLUMNS = [
  '80px',
  'minmax(160px, 4fr)',
  'minmax(120px, 3fr)',
  '110px',
  '110px',
  '120px',
  '220px',
]

// Element Plus types a column slot's row loosely, not by the table's data.
const productOf = (row: unknown) => row as Product
</script>

<template>
  <!-- A failed load shows the error rather than an empty table, which would
       read as "no products". -->
  <LoadError v-if="failed && !fetching" @retry="emit('retry')" />
  <!-- Nothing to show yet: the first load, or a retry when no list has
       loaded before. Otherwise the last list stays, masked, while loading. -->
  <TableSkeleton v-else-if="!products" :columns="SKELETON_COLUMNS" />
  <ElTable v-else v-loading="fetching" :data="products" row-key="id" border>
    <ElTableColumn prop="id" label="編號" width="80" align="right" />
    <ElTableColumn prop="name" label="商品名稱" min-width="160" />
    <ElTableColumn prop="category" label="分類" min-width="120" />
    <ElTableColumn prop="quantity" label="目前庫存" width="110" align="right" />
    <ElTableColumn prop="safetyStock" label="安全庫存" width="110" align="right" />
    <ElTableColumn label="庫存狀態" width="120" align="center">
      <template #default="{ row }">
        <StatusTag :status="row.stockStatus" />
      </template>
    </ElTableColumn>
    <ElTableColumn label="操作" width="220" align="center">
      <template #default="{ row }">
        <ElButton link type="primary" @click="emit('stock', productOf(row), 'IN')">入庫</ElButton>
        <ElButton link type="primary" @click="emit('stock', productOf(row), 'OUT')">出庫</ElButton>
        <ElButton link type="primary" @click="emit('edit', productOf(row))">編輯</ElButton>
        <ElButton link type="danger" @click="emit('delete', productOf(row))">刪除</ElButton>
      </template>
    </ElTableColumn>
  </ElTable>
</template>
