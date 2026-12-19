<script setup lang="ts">
import { ElSkeleton, ElSkeletonItem } from 'element-plus'

// One CSS grid track per column of the table it stands in for, with the
// table's widths (fixed, or minmax by min-width as ElTable shares the rest),
// so the table takes its place without the layout moving.
const props = defineProps<{ columns: string[] }>()

const SKELETON_ROW_COUNT = 5
</script>

<template>
  <ElSkeleton animated class="skeleton">
    <template #template>
      <div
        v-for="row in SKELETON_ROW_COUNT + 1"
        :key="`skeleton-${row}`"
        class="row"
        :style="{ gridTemplateColumns: props.columns.join(' ') }"
      >
        <div v-for="(_, index) in props.columns" :key="`cell-${index}`" class="cell">
          <ElSkeletonItem variant="text" />
        </div>
      </div>
    </template>
  </ElSkeleton>
</template>

<style scoped>
.skeleton {
  border: 1px solid var(--el-border-color-lighter);
  /* Its columns keep the table's minimum widths: on a narrow screen it
     scrolls sideways, as the table does, rather than widening the page. */
  overflow-x: auto;
}

.row {
  display: grid;
}

.row + .row {
  border-top: 1px solid var(--el-border-color-lighter);
}

.cell {
  padding: 12px;
}
</style>
