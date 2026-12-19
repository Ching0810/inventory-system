<script setup lang="ts">
import { ElTableColumn, ElTag } from 'element-plus'

import type { StockTransaction } from '@/api/stock/types'
import DataTable from '@/components/ui/DataTable.vue'
import { useIsMobile } from '@/hooks/useIsMobile'
import { STOCK_TRANSACTION_TYPE_LABEL } from '@/lib/domain/stock/constants'
import { formatTransactionTime } from '@/lib/domain/stock/formatter'

// The history as the query holds it: undefined until it has loaded.
defineProps<{
  transactions: StockTransaction[] | undefined
  fetching: boolean
  failed: boolean
}>()

const emit = defineEmits<{ retry: [] }>()

const isMobile = useIsMobile()
const MOBILE_MIN_WIDTH = { time: 100, name: 84, type: 60, quantity: 56 }

// The table's columns below, as the skeleton lays them out.
const SKELETON_COLUMNS = {
  desktop: ['200px', 'minmax(160px, 1fr)', '100px', '110px'],
  mobile: Object.values(MOBILE_MIN_WIDTH).map((width) => `minmax(${width}px, ${width}fr)`),
}

// Element Plus types a column slot's row loosely, not by the table's data.
const transactionOf = (row: unknown) => row as StockTransaction
</script>

<template>
  <DataTable
    :data="transactions"
    :fetching="fetching"
    :failed="failed"
    :skeleton-columns="SKELETON_COLUMNS"
    row-key="id"
    @retry="emit('retry')"
  >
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
    <ElTableColumn label="商品名稱" :min-width="isMobile ? MOBILE_MIN_WIDTH.name : 160">
      <template #default="{ row }">
        {{ transactionOf(row).productName }}
        <!-- Its movements stay in the history, but it is no longer in the
             product list: say so, or it reads as a mistake. -->
        <ElTag
          v-if="transactionOf(row).productDeleted"
          type="info"
          size="small"
          disable-transitions
          class="deleted"
        >
          已刪除
        </ElTag>
      </template>
    </ElTableColumn>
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
  </DataTable>
</template>

<style scoped>
.deleted {
  margin-left: 6px;
}

/* The date above the time, each whole. */
.stacked > span {
  display: block;
}
</style>
