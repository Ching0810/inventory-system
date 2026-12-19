<script setup lang="ts" generic="Row extends object">
import { ElTable, vLoading } from 'element-plus'
import { computed } from 'vue'

import LoadError from '@/components/ui/LoadError.vue'
import TableSkeleton from '@/components/ui/TableSkeleton.vue'
import { useIsMobile } from '@/hooks/useIsMobile'

// A query's list as a table: the error if it failed, a skeleton until a first
// list has loaded, then the table, masked while it loads again. The caller
// gives the columns (the default slot); anything else, such as row-key or
// @row-click, goes to ElTable.
defineOptions({ inheritAttrs: false })

const props = defineProps<{
  /** As the query holds it: undefined until one has loaded. */
  data: Row[] | undefined
  fetching: boolean
  failed: boolean
  /** The columns' widths, as CSS grid tracks, on each size of screen. */
  skeletonColumns: { desktop: string[]; mobile: string[] }
}>()

const emit = defineEmits<{ retry: [] }>()

// ElTable types its rows as any record; every row object is one.
const rows = computed(() => props.data as Record<PropertyKey, unknown>[] | undefined)

const isMobile = useIsMobile()
const skeletonColumns = computed(() => props.skeletonColumns[isMobile.value ? 'mobile' : 'desktop'])
</script>

<template>
  <!-- A failed load shows the error rather than an empty table, which would
       read as "nothing here". -->
  <LoadError v-if="failed && !fetching" @retry="emit('retry')" />
  <!-- Nothing to show yet: the first load, or a retry when no list has
       loaded before. Otherwise the last list stays, masked, while loading. -->
  <TableSkeleton v-else-if="!data" :columns="skeletonColumns" />
  <ElTable v-else v-loading="fetching" :data="rows" border v-bind="$attrs">
    <slot />
  </ElTable>
</template>
