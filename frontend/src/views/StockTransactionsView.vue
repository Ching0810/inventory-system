<script setup lang="ts">
import { ElCard, ElTable, ElTableColumn, vLoading } from 'element-plus'

import { useStockTransactionList } from '@/api/queries/useStockTransactionList'
import type { StockTransaction } from '@/api/stock'
import LoadError from '@/components/ui/LoadError.vue'
import TableSkeleton from '@/components/ui/TableSkeleton.vue'
import { STOCK_TRANSACTION_TYPE_LABEL } from '@/lib/domain/stock/constants'
import { formatTransactionTime } from '@/lib/domain/stock/formatter'

const { data: transactions, isError, isFetching, refetch } = useStockTransactionList()

// The table's columns below, as the skeleton lays them out.
const SKELETON_COLUMNS = ['200px', 'minmax(160px, 1fr)', '100px', '110px']

// Element Plus types a column slot's row loosely, not by the table's data.
const transactionOf = (row: unknown) => row as StockTransaction
</script>

<template>
  <ElCard shadow="never">
    <!-- As on the products page: a failed load shows the error, not an empty table. -->
    <LoadError v-if="isError && !isFetching" @retry="refetch()" />
    <TableSkeleton v-else-if="!transactions" :columns="SKELETON_COLUMNS" />
    <ElTable v-else v-loading="isFetching" :data="transactions" row-key="id" border>
      <ElTableColumn label="時間" width="200">
        <template #default="{ row }">
          {{ formatTransactionTime(transactionOf(row).createdAt) }}
        </template>
      </ElTableColumn>
      <ElTableColumn prop="productName" label="商品名稱" min-width="160" />
      <ElTableColumn label="類型" width="100" align="center">
        <template #default="{ row }">
          {{ STOCK_TRANSACTION_TYPE_LABEL[transactionOf(row).type] }}
        </template>
      </ElTableColumn>
      <ElTableColumn prop="quantity" label="數量" width="110" align="right" />
    </ElTable>
  </ElCard>
</template>
