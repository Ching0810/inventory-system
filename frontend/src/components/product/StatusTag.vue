<script setup lang="ts">
import { ElTag } from 'element-plus'

import type { StockStatus } from '@/api/products'
import { STOCK_STATUS_LABEL } from '@/constants/stock-status'

const TAG_TYPE: Record<StockStatus, 'success' | 'warning' | 'danger'> = {
  NORMAL: 'success',
  LOW: 'warning',
  OUT_OF_STOCK: 'danger',
}

defineProps<{ status: StockStatus }>()
</script>

<template>
  <ElTag :type="TAG_TYPE[status]" disable-transitions>{{ STOCK_STATUS_LABEL[status] }}</ElTag>
</template>
