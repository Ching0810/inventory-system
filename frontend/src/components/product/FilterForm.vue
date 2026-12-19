<script setup lang="ts">
import { ElButton, ElForm, ElFormItem, ElInput, ElOption, ElSelect } from 'element-plus'
import { reactive } from 'vue'

import type { ProductFilter } from '@/api/products'
import { EMPTY_PRODUCT_FILTER } from '@/lib/domain/product/constants'
import { STOCK_STATUS_LABEL } from '@/lib/domain/stock/constants'

// What the inputs hold: typing alone doesn't search, 查詢 and 重設 do.
const emit = defineEmits<{ search: [filter: Required<ProductFilter>] }>()

const filter = reactive<Required<ProductFilter>>({ ...EMPTY_PRODUCT_FILTER })

const search = () => emit('search', { ...filter })

const reset = () => {
  Object.assign(filter, EMPTY_PRODUCT_FILTER)
  search()
}
</script>

<template>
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
      <ElButton @click="reset">重設</ElButton>
    </ElFormItem>
  </ElForm>
</template>

<style scoped>
.status-select {
  width: 140px;
}
</style>
