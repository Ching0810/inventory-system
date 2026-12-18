<script setup lang="ts">
import { ElButton, ElResult } from 'element-plus'

// Shown in place of data that failed to load; the page decides how to retry.
defineEmits<{ retry: [] }>()
</script>

<template>
  <ElResult icon="error" title="資料載入失敗" sub-title="請稍後再試，或確認網路連線是否正常">
    <template #extra>
      <ElButton type="primary" @click="$emit('retry')">重新載入</ElButton>
    </template>
  </ElResult>
</template>
