<script setup lang="ts">
import { ElButton, ElDescriptions, ElDescriptionsItem, ElDrawer } from 'element-plus'

import type { Product } from '@/api/product/types'
import StatusTag from '@/components/product/StatusTag.vue'
import type { StockTransactionType } from '@/lib/domain/stock/types'

// On a phone, a tapped row's product in full (the table shows only part of
// it), and what can be done with it. Choosing closes this drawer; the page
// then opens the chosen form.
defineProps<{ product: Product | null }>()
const open = defineModel<boolean>('open', { required: true })

const emit = defineEmits<{
  stock: [type: StockTransactionType]
  edit: []
  delete: []
}>()

const choose = (action: () => void) => {
  open.value = false
  action()
}
</script>

<template>
  <ElDrawer v-model="open" :title="product?.name" direction="btt" size="auto">
    <ElDescriptions v-if="product" :column="1" border>
      <ElDescriptionsItem label="編號">{{ product.id }}</ElDescriptionsItem>
      <ElDescriptionsItem label="分類">{{ product.category }}</ElDescriptionsItem>
      <ElDescriptionsItem label="目前庫存">{{ product.quantity }}</ElDescriptionsItem>
      <ElDescriptionsItem label="安全庫存">{{ product.safetyStock }}</ElDescriptionsItem>
      <ElDescriptionsItem label="庫存狀態">
        <StatusTag :status="product.stockStatus" />
      </ElDescriptionsItem>
    </ElDescriptions>

    <template #footer>
      <div class="actions">
        <ElButton type="primary" @click="choose(() => emit('stock', 'IN'))">入庫</ElButton>
        <ElButton type="primary" @click="choose(() => emit('stock', 'OUT'))">出庫</ElButton>
        <ElButton @click="choose(() => emit('edit'))">編輯</ElButton>
        <ElButton type="danger" @click="choose(() => emit('delete'))">刪除</ElButton>
      </div>
    </template>
  </ElDrawer>
</template>

<style scoped>
/* Four equal buttons across the drawer, easy to hit with a thumb. */
.actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.actions .el-button {
  margin: 0;
}
</style>
