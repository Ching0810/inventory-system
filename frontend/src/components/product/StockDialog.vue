<script setup lang="ts">
import {
  ElButton,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInputNumber,
  ElMessage,
  type FormInstance,
  type FormItemRule,
  type FormRules,
  vLoading,
} from 'element-plus'
import { computed, reactive, ref, useTemplateRef } from 'vue'

import { isApiError } from '@/api/http'
import type { Product } from '@/api/products'
import { useStockIn } from '@/api/queries/useStockIn'
import { useStockOut } from '@/api/queries/useStockOut'
import type { StockTransactionType } from '@/api/stock'
import { PRODUCT_LIMITS } from '@/constants/product'

// The product to move stock of, as the list shows it now: its stock is kept
// up to date while the dialog is open. Null only while the dialog is closed.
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

// The same limits as sp_stock_in / sp_stock_out, checked against the stock
// the list shows, so most refusals never reach the backend.
const checkLimit: FormItemRule['validator'] = (_rule, value: number, callback) => {
  const stock = props.product?.quantity ?? 0
  if (props.type === 'OUT' && value > stock) {
    return callback(new Error(`庫存不足，目前庫存為 ${stock}`))
  }
  const room = PRODUCT_LIMITS.STOCK_MAX - stock
  if (props.type === 'IN' && value > room) {
    return callback(
      new Error(`入庫後將超過庫存上限 ${PRODUCT_LIMITS.STOCK_MAX}，最多可再入庫 ${room}`),
    )
  }
  callback()
}

// On change as well as blur: the arrow buttons change the number without the
// box losing focus, and an error should go as soon as the number is right.
const rules: FormRules<typeof form> = {
  quantity: [
    { required: true, message: '請輸入數量', trigger: ['blur', 'change'] },
    { validator: checkLimit, trigger: ['blur', 'change'] },
  ],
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
    // A 404: the product is gone, nothing to retry. A 409: the stock changed
    // meanwhile; the list has been fetched again by now, so checking again
    // shows the limit by the current stock. Otherwise, stay open to retry.
    if (isApiError(error, 404)) open.value = false
    else if (isApiError(error, 409)) formRef.value?.validateField('quantity').catch(() => {})
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <ElDialog
    v-model="open"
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
  </ElDialog>
</template>
