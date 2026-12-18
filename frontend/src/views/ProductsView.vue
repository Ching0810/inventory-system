<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import {
  ElButton,
  ElCard,
  ElForm,
  ElFormItem,
  ElInput,
  ElMessage,
  ElOption,
  ElSelect,
  ElTable,
  ElTableColumn,
  vLoading,
} from 'element-plus'

import { listProducts, type Product, type ProductFilter } from '@/api/products'
import StockStatusTag from '@/components/StockStatusTag.vue'
import { STOCK_STATUS_LABEL } from '@/constants/stock-status'

const filter = reactive<Required<ProductFilter>>({ name: '', category: '', status: '' })
const products = ref<Product[]>([])
const loading = ref(false)

// The search in flight: a newer search, or leaving the page, cancels it, so
// a slow answer to an older search can't overwrite a newer one.
let inFlight: AbortController | undefined

const loadProducts = async () => {
  inFlight?.abort()
  const current = new AbortController()
  inFlight = current
  loading.value = true
  try {
    products.value = await listProducts(filter, current.signal)
  } catch (error) {
    if (current.signal.aborted) return
    console.error(error)
    ElMessage.error('商品清單載入失敗，請稍後再試')
  } finally {
    if (inFlight === current) loading.value = false
  }
}

const resetFilter = () => {
  Object.assign(filter, { name: '', category: '', status: '' })
  loadProducts()
}

onMounted(loadProducts)
onBeforeUnmount(() => inFlight?.abort())
</script>

<template>
  <ElCard shadow="never">
    <ElForm inline @submit.prevent="loadProducts">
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

    <ElTable v-loading="loading" :data="products" row-key="id" border>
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
