<script setup lang="ts">
import { ElTag } from 'element-plus'

import { STOCK_STATUS_LABEL } from '@/lib/domain/stock/constants'
import type { StockStatus } from '@/lib/domain/stock/types'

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
