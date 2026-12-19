<script setup lang="ts">
import {
  ElButton,
  ElForm,
  ElFormItem,
  ElInput,
  ElInputNumber,
  ElMessage,
  type FormInstance,
  type FormRules,
  vLoading,
} from 'element-plus'
import { reactive, ref, useTemplateRef } from 'vue'

import type { Product, ProductInput } from '@/api/product/types'
import { useCreateProduct } from '@/api/queries/product/useCreateProduct'
import { useUpdateProduct } from '@/api/queries/product/useUpdateProduct'
import ResponsiveDialog from '@/components/ui/ResponsiveDialog.vue'
import { isApiError } from '@/lib/core/http'
import { PRODUCT_LIMITS } from '@/lib/domain/product/constants'

// The product to edit, or null to create one.
const props = defineProps<{ product: Product | null }>()
const open = defineModel<boolean>('open', { required: true })

interface FormState {
  name: string
  category: string
  // Empty while the user clears the box; the rules then refuse to save.
  safetyStock: number | undefined
}

const formRef = useTemplateRef<FormInstance>('productForm')
const form = reactive<FormState>({ name: '', category: '', safetyStock: 0 })

// The backend refuses < and > too; checked here so the user sees why.
const NO_ANGLE_BRACKETS = {
  pattern: PRODUCT_LIMITS.TEXT_PATTERN,
  message: '不可包含 < 或 >',
  trigger: 'blur',
}

const rules: FormRules<FormState> = {
  name: [
    { required: true, whitespace: true, message: '請輸入商品名稱', trigger: 'blur' },
    NO_ANGLE_BRACKETS,
  ],
  category: [
    { required: true, whitespace: true, message: '請輸入分類', trigger: 'blur' },
    NO_ANGLE_BRACKETS,
  ],
  safetyStock: [{ required: true, message: '請輸入安全庫存', trigger: 'blur' }],
}

const createProduct = useCreateProduct()
const updateProduct = useUpdateProduct()

// From the click until the save settles, validation included: a second click
// in that time is ignored. The save button stays enabled meanwhile: disabling
// the button that has focus drops focus out of the dialog, and Element Plus
// then can't return it to the button that opened the dialog.
const submitting = ref(false)

const fillForm = () => {
  const { name = '', category = '', safetyStock = 0 } = props.product ?? {}
  Object.assign(form, { name, category, safetyStock })
}

/** Saves, and returns what to tell the user. */
const save = async (input: ProductInput) => {
  if (props.product) {
    await updateProduct.mutateAsync({ id: props.product.id, input })
    return '已更新商品'
  }
  await createProduct.mutateAsync(input)
  return '已新增商品'
}

const submit = async () => {
  if (submitting.value) return
  submitting.value = true
  try {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    // The backend trims too; trimming here means what is saved is what passed the checks.
    const message = await save({
      name: form.name.trim(),
      category: form.category.trim(),
      safetyStock: form.safetyStock as number,
    })
    ElMessage.success(message)
    open.value = false
  } catch (error) {
    // The query client has already logged the failure and told the user. A
    // 404 means the product was deleted meanwhile, so saving again can't
    // work; on any other failure the dialog stays open with what they typed,
    // to try again.
    if (isApiError(error, 404)) open.value = false
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <ResponsiveDialog
    v-model:open="open"
    :title="product ? '編輯商品' : '新增商品'"
    width="480px"
    @open="fillForm"
    @closed="formRef?.clearValidate()"
  >
    <ElForm
      ref="productForm"
      v-loading="submitting"
      :model="form"
      :rules="rules"
      label-width="90px"
      @submit.prevent="submit"
    >
      <ElFormItem label="商品名稱" prop="name">
        <ElInput v-model="form.name" :maxlength="PRODUCT_LIMITS.NAME_MAX_LENGTH" show-word-limit />
      </ElFormItem>
      <ElFormItem label="分類" prop="category">
        <ElInput
          v-model="form.category"
          :maxlength="PRODUCT_LIMITS.CATEGORY_MAX_LENGTH"
          show-word-limit
        />
      </ElFormItem>
      <ElFormItem label="安全庫存" prop="safetyStock">
        <ElInputNumber
          v-model="form.safetyStock"
          :min="0"
          :max="PRODUCT_LIMITS.STOCK_MAX"
          :precision="0"
          controls-position="right"
        />
      </ElFormItem>
    </ElForm>

    <template #footer>
      <ElButton @click="open = false">取消</ElButton>
      <ElButton type="primary" @click="submit">儲存</ElButton>
    </template>
  </ResponsiveDialog>
</template>
