<script setup lang="ts">
import { ElCard } from 'element-plus'

import { useStockTransactionList } from '@/api/queries/stock/useStockTransactionList'
import ListTable from '@/components/stock-transaction/ListTable.vue'

const { data: transactions, isError, isFetching, refetch } = useStockTransactionList()
</script>

<template>
  <ElCard shadow="never">
    <ListTable
      :transactions="transactions"
      :fetching="isFetching"
      :failed="isError"
      @retry="refetch()"
    />
  </ElCard>
</template>
