<script setup lang="ts">
import { ElConfigProvider, ElContainer, ElHeader, ElMain, ElMenu, ElMenuItem } from 'element-plus'
import zhTw from 'element-plus/es/locale/lang/zh-tw'
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <!-- zh-tw: Element Plus's own texts (empty table, dialog buttons) in Traditional Chinese. -->
  <ElConfigProvider :locale="zhTw">
    <ElContainer class="layout">
      <ElHeader class="header">
        <h1 class="title">商品庫存管理系統</h1>
        <!-- router: each item's index is the path it opens. -->
        <ElMenu mode="horizontal" router :default-active="route.path" :ellipsis="false" class="nav">
          <ElMenuItem index="/products">商品管理</ElMenuItem>
          <ElMenuItem index="/stock-transactions">庫存異動紀錄</ElMenuItem>
        </ElMenu>
      </ElHeader>
      <ElMain class="main">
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
  gap: 0;
  align-items: center;
  background: var(--el-bg-color);
  border-bottom: 1px solid var(--el-border-color-light);
}

.title {
  margin: 0 32px 0 0;
  font-size: 20px;
  color: var(--el-text-color-primary);
}

.nav {
  height: 100%;
  border-bottom: none;
}

/* A phone is too narrow for the title and the menu side by side. */
@media (max-width: 767px) {
  .header {
    flex-direction: column;
    align-items: flex-start;
    height: auto;
    padding-top: 12px;
  }

  .title {
    margin: 0;
    font-size: 18px;
  }

  .nav {
    height: 48px;
  }

  /* Less space around the page, so the tables get more of the screen. */
  .main {
    padding: 12px;
  }
}
</style>
