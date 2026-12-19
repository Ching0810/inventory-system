<script setup lang="ts">
import { ElCard, ElTable, ElTableColumn, vLoading } from 'element-plus'
import { computed } from 'vue'

import { useStockTransactionList } from '@/api/queries/useStockTransactionList'
import type { StockTransaction } from '@/api/stock'
import LoadError from '@/components/ui/LoadError.vue'
import TableSkeleton from '@/components/ui/TableSkeleton.vue'
import { useIsMobile } from '@/composables/useIsMobile'
import { STOCK_TRANSACTION_TYPE_LABEL } from '@/lib/domain/stock/constants'
import { formatTransactionTime } from '@/lib/domain/stock/formatter'

const { data: transactions, isError, isFetching, refetch } = useStockTransactionList()

// On a phone the date and time go on two lines, and the columns share the
// width by their minimums (wide enough for each header and value on one
// line), so the table fits the screen and no one column takes all the room.
const isMobile = useIsMobile()
const MOBILE_MIN_WIDTH = { time: 100, name: 84, type: 60, quantity: 56 }

// The table's columns below, as the skeleton lays them out.
const SKELETON_COLUMNS = {
  desktop: ['200px', 'minmax(160px, 1fr)', '100px', '110px'],
  mobile: Object.values(MOBILE_MIN_WIDTH).map((width) => `minmax(${width}px, ${width}fr)`),
}
const skeletonColumns = computed(() => SKELETON_COLUMNS[isMobile.value ? 'mobile' : 'desktop'])

// Element Plus types a column slot's row loosely, not by the table's data.
const transactionOf = (row: unknown) => row as StockTransaction
</script>

<template>
  <ElCard shadow="never">
    <!-- As on the products page: a failed load shows the error, not an empty table. -->
    <LoadError v-if="isError && !isFetching" @retry="refetch()" />
    <TableSkeleton v-else-if="!transactions" :columns="skeletonColumns" />
    <ElTable v-else v-loading="isFetching" :data="transactions" row-key="id" border>
      <ElTableColumn
        label="時間"
        :width="isMobile ? undefined : 200"
        :min-width="isMobile ? MOBILE_MIN_WIDTH.time : undefined"
      >
        <template #default="{ row }">
          <span :class="{ stacked: isMobile }">
            <span>{{ formatTransactionTime(transactionOf(row).createdAt).date }}</span>
            {{ ' ' }}
            <span>{{ formatTransactionTime(transactionOf(row).createdAt).time }}</span>
          </span>
        </template>
      </ElTableColumn>
      <ElTableColumn
        prop="productName"
        label="商品名稱"
        :min-width="isMobile ? MOBILE_MIN_WIDTH.name : 160"
      />
      <ElTableColumn
        label="類型"
        :width="isMobile ? undefined : 100"
        :min-width="isMobile ? MOBILE_MIN_WIDTH.type : undefined"
        align="center"
      >
        <template #default="{ row }">
          {{ STOCK_TRANSACTION_TYPE_LABEL[transactionOf(row).type] }}
        </template>
      </ElTableColumn>
      <ElTableColumn
        prop="quantity"
        label="數量"
        :width="isMobile ? undefined : 110"
        :min-width="isMobile ? MOBILE_MIN_WIDTH.quantity : undefined"
        align="right"
      />
    </ElTable>
  </ElCard>
</template>

<style scoped>
/* The date above the time, each whole. */
.stacked > span {
  display: block;
}
</style>
