<script setup lang="ts">
import { ElConfigProvider, ElContainer, ElHeader, ElMain } from 'element-plus'
import zhTw from 'element-plus/es/locale/lang/zh-tw'
</script>

<template>
  <!-- zh-tw: Element Plus's own texts (empty table, dialog buttons) in Traditional Chinese. -->
  <ElConfigProvider :locale="zhTw">
    <ElContainer class="layout">
      <ElHeader class="header">
        <h1 class="title">商品庫存管理系統</h1>
      </ElHeader>
      <ElMain>
        <RouterView />
      </ElMain>
    </ElContainer>
  </ElConfigProvider>
</template>

<style>
body {
  margin: 0;
  background: var(--el-bg-color-page);
}
</style>

<style scoped>
.layout {
  min-height: 100vh;
}

.header {
  display: flex;
  align-items: center;
  background: var(--el-bg-color);
  border-bottom: 1px solid var(--el-border-color-light);
}

.title {
  margin: 0;
  font-size: 20px;
  color: var(--el-text-color-primary);
}
</style>
