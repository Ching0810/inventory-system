<script setup lang="ts">
import { ElForm, ElFormItem, ElInput, ElOption, ElSelect } from 'element-plus'
import { reactive, watch } from 'vue'

import type { ProductFilter } from '@/api/product/types'
import { useDebouncedState } from '@/hooks/useDebouncedState'
import { EMPTY_PRODUCT_FILTER } from '@/lib/domain/product/constants'
import { STOCK_STATUS_LABEL } from '@/lib/domain/stock/constants'

// Searches as the inputs change, once typing has paused: not on every key.
// Each input clears with its own ×.
const emit = defineEmits<{ search: [filter: Required<ProductFilter>] }>()

const SEARCH_DELAY_MS = 300

const filter = reactive<Required<ProductFilter>>({ ...EMPTY_PRODUCT_FILTER })

const debouncedFilter = useDebouncedState(() => ({ ...filter }), SEARCH_DELAY_MS)
watch(debouncedFilter, (value) => emit('search', value))
</script>

<template>
  <ElForm label-position="top" class="fields">
    <ElFormItem label="商品名稱">
      <ElInput v-model="filter.name" placeholder="輸入部分名稱" clearable />
    </ElFormItem>
    <ElFormItem label="分類">
      <ElInput v-model="filter.category" placeholder="輸入部分分類" clearable />
    </ElFormItem>
    <ElFormItem label="庫存狀態">
      <ElSelect v-model="filter.status" placeholder="全部" clearable>
        <ElOption
          v-for="(label, value) in STOCK_STATUS_LABEL"
          :key="value"
          :label="label"
          :value="value"
        />
      </ElSelect>
    </ElFormItem>
  </ElForm>
</template>

<style scoped>
/* As many fields to a row as fit, each as wide as the others: one column
   on a phone. */
.fields {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.fields :deep(.el-form-item) {
  margin-bottom: 0;
}
</style>
