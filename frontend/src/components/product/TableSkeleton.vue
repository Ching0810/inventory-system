<script setup lang="ts">
import { ElSkeleton, ElSkeletonItem } from 'element-plus'

const SKELETON_ROW_COUNT = 5

// One per ProductsView table column, with the same widths, so the table takes
// the skeleton's place without the layout moving.
const COLUMNS = ['id', 'name', 'category', 'quantity', 'safetyStock', 'status', 'actions']
</script>

<template>
  <ElSkeleton animated class="skeleton">
    <template #template>
      <div v-for="row in SKELETON_ROW_COUNT + 1" :key="`skeleton-${row}`" class="row">
        <div v-for="column in COLUMNS" :key="column" class="cell">
          <ElSkeletonItem variant="text" />
        </div>
      </div>
    </template>
  </ElSkeleton>
</template>

<style scoped>
.skeleton {
  border: 1px solid var(--el-border-color-lighter);
}

/* The table's columns: fixed widths, and name / category sharing the rest by
   their min-width, as ElTable does. */
.row {
  display: grid;
  grid-template-columns: 80px minmax(160px, 4fr) minmax(120px, 3fr) 110px 110px 120px 220px;
}

.row + .row {
  border-top: 1px solid var(--el-border-color-lighter);
}

.cell {
  padding: 12px;
}
</style>
