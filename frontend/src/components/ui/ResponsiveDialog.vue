<script setup lang="ts">
import { ElDialog, ElDrawer } from 'element-plus'

import { useIsMobile } from '@/composables/useIsMobile'

// A dialog on a wide screen; on a phone, a drawer from the bottom, as tall
// as its content. `width` is the dialog's: never wider than the screen.
defineProps<{ title: string; width: string }>()
const open = defineModel<boolean>('open', { required: true })
defineEmits<{ open: []; closed: [] }>()

const isMobile = useIsMobile()
</script>

<template>
  <ElDrawer
    v-if="isMobile"
    v-model="open"
    :title="title"
    direction="btt"
    size="auto"
    @open="$emit('open')"
    @closed="$emit('closed')"
  >
    <slot />
    <template #footer>
      <slot name="footer" />
    </template>
  </ElDrawer>
  <ElDialog
    v-else
    v-model="open"
    :title="title"
    :width="`min(${width}, calc(100vw - 32px))`"
    @open="$emit('open')"
    @closed="$emit('closed')"
  >
    <slot />
    <template #footer>
      <slot name="footer" />
    </template>
  </ElDialog>
</template>
