<script setup lang="ts">
import { ElButton, ElForm, ElFormItem, ElInput, ElOption, ElSelect } from 'element-plus'
import { reactive } from 'vue'

import type { ProductFilter } from '@/api/product/types'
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
  <ElForm label-position="top" class="fields" @submit.prevent="search">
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
    <ElFormItem class="actions">
      <ElButton type="primary" native-type="submit">查詢</ElButton>
      <ElButton @click="reset">重設</ElButton>
    </ElFormItem>
  </ElForm>
</template>

<style scoped>
/* As many fields to a row as fit, each as wide as the others, with the
   buttons in line with the inputs: one column on a phone. */
.fields {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.fields :deep(.el-form-item) {
  margin-bottom: 0;
}

.actions {
  align-self: end;
}

/* Two equal buttons across the row on a phone, easy to hit with a thumb. */
@media (max-width: 767px) {
  .actions :deep(.el-form-item__content) {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .actions .el-button {
    margin: 0;
  }
}
</style>
