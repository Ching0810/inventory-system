<script setup lang="ts">
import { reactive, ref } from 'vue'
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

import type { ProductFilter } from '@/api/products'
import { useProductList } from '@/api/queries/useProductList'
import StockStatusTag from '@/components/StockStatusTag.vue'
import { STOCK_STATUS_LABEL } from '@/constants/stock-status'

const EMPTY_FILTER: Required<ProductFilter> = { name: '', category: '', status: '' }

// What the inputs hold, and what was last searched for: typing alone doesn't search.
const filter = reactive({ ...EMPTY_FILTER })
const appliedFilter = ref({ ...EMPTY_FILTER })

const { data: products, isFetching, refetch } = useProductList(appliedFilter)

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

    <ElTable v-loading="isFetching" :data="products ?? []" row-key="id" border>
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
    </ElTable>
  </ElCard>
</template>

<style scoped>
.status-select {
  width: 140px;
}
</style>
