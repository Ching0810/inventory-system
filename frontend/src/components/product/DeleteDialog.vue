<script setup lang="ts">
import { ElButton, ElMessage, vLoading } from 'element-plus'
import { ref } from 'vue'

import type { Product } from '@/api/product/types'
import { useDeleteProduct } from '@/api/queries/product/useDeleteProduct'
import ResponsiveDialog from '@/components/ui/ResponsiveDialog.vue'
import { isApiError } from '@/lib/core/http'

// The product to delete; null only while the dialog is closed.
const props = defineProps<{ product: Product | null }>()
const open = defineModel<boolean>('open', { required: true })

const deleteProduct = useDeleteProduct()

// From the click until the delete settles: a second click in that time is
// ignored. The button stays enabled, as in FormDialog, so focus stays
// in the dialog and returns to the 刪除 button that opened it.
const deleting = ref(false)

const confirmDelete = async () => {
  if (!props.product || deleting.value) return
  deleting.value = true
  try {
    await deleteProduct.mutateAsync(props.product.id)
    ElMessage.success('已刪除商品')
    open.value = false
  } catch (error) {
    // The query client has already logged the failure and told the user. A
    // 404 means the product is already gone, so there is nothing to retry;
    // on any other failure the dialog stays open to try again.
    if (isApiError(error, 404)) open.value = false
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <ResponsiveDialog v-model:open="open" title="刪除商品" width="420px">
    <p v-loading="deleting" class="message">
      確定要刪除「{{ product?.name }}」嗎？刪除後商品不會出現在清單中，異動紀錄仍會保留。
    </p>

    <template #footer>
      <ElButton @click="open = false">取消</ElButton>
      <ElButton type="danger" @click="confirmDelete">刪除</ElButton>
    </template>
  </ResponsiveDialog>
</template>

<style scoped>
.message {
  margin: 0;
  line-height: 1.6;
}
</style>
