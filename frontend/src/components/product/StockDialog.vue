<script setup lang="ts">
import {
  ElButton,
  ElForm,
  ElFormItem,
  ElInputNumber,
  ElMessage,
  type FormInstance,
  type FormRules,
  vLoading,
} from 'element-plus'
import { computed, reactive, ref, useTemplateRef } from 'vue'

import type { Product } from '@/api/product/types'
import { useStockIn } from '@/api/queries/stock/useStockIn'
import { useStockOut } from '@/api/queries/stock/useStockOut'
import ResponsiveDialog from '@/components/ui/ResponsiveDialog.vue'
import { isApiError } from '@/lib/core/http'
import { PRODUCT_LIMITS } from '@/lib/domain/product/constants'
import type { StockTransactionType } from '@/lib/domain/stock/types'

// The product to move stock of; null only while the dialog is closed.
const props = defineProps<{ product: Product | null; type: StockTransactionType }>()
const open = defineModel<boolean>('open', { required: true })

const LABEL = {
  IN: { title: '商品入庫', quantity: '入庫數量', done: '已入庫' },
  OUT: { title: '商品出庫', quantity: '出庫數量', done: '已出庫' },
} as const
const label = computed(() => LABEL[props.type])

const formRef = useTemplateRef<FormInstance>('stockForm')
// Empty while the user clears the box; the rules then refuse to save.
const form = reactive<{ quantity: number | undefined }>({ quantity: undefined })

// Only the form of the number is checked here (the box keeps it a whole
// number from 1 to the stock limit). Whether the stock allows it, only the
// procedure can tell, under its row lock: a refusal comes back as a 409.
// On change as well as blur: the arrow buttons set a number without the box
// losing focus, and the error should go as soon as there is one.
const rules: FormRules<typeof form> = {
  quantity: [{ required: true, message: '請輸入數量', trigger: ['blur', 'change'] }],
}

const stockIn = useStockIn()
const stockOut = useStockOut()

// From the click until the save settles: a second click in that time is
// ignored. The button stays enabled, as in FormDialog, so focus stays in the
// dialog and returns to the button that opened it.
const submitting = ref(false)

const submit = async () => {
  if (!props.product || submitting.value) return
  submitting.value = true
  try {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    const movement = { productId: props.product.id, quantity: form.quantity as number }
    await (props.type === 'IN' ? stockIn : stockOut).mutateAsync(movement)
    ElMessage.success(`${label.value.done} ${movement.quantity}`)
    open.value = false
  } catch (error) {
    // The query client has already logged the failure and told the user.
    // A 404: the product is gone, nothing to retry. Otherwise (a 409 among
    // them) the dialog stays open, to change the quantity or try again.
    if (isApiError(error, 404)) open.value = false
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <ResponsiveDialog
    v-model:open="open"
    :title="label.title"
    width="420px"
    @open="form.quantity = undefined"
    @closed="formRef?.clearValidate()"
  >
    <ElForm
      ref="stockForm"
      v-loading="submitting"
      :model="form"
      :rules="rules"
      label-width="90px"
      @submit.prevent="submit"
    >
      <ElFormItem label="商品名稱">{{ product?.name }}</ElFormItem>
      <ElFormItem label="目前庫存">{{ product?.quantity }}</ElFormItem>
      <ElFormItem :label="label.quantity" prop="quantity">
        <ElInputNumber
          v-model="form.quantity"
          :min="1"
          :max="PRODUCT_LIMITS.STOCK_MAX"
          :precision="0"
          controls-position="right"
        />
      </ElFormItem>
    </ElForm>

    <template #footer>
      <ElButton @click="open = false">取消</ElButton>
      <ElButton type="primary" @click="submit">確定</ElButton>
    </template>
  </ResponsiveDialog>
</template>
