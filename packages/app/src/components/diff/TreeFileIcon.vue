<script setup lang="ts">
import { computed } from 'vue'
import { treeFileIcon } from '../../state/tree-icons'

const props = defineProps<{
  path: string
}>()

const icon = computed(() => treeFileIcon(props.path))
</script>

<template>
  <!-- The symbols come from the sprite `DiffsPage` renders once. -->
  <svg v-if="icon" class="h-4 w-4 shrink-0" viewBox="0 0 16 16" :style="{ color: icon.color }" aria-hidden="true">
    <use :href="`#${icon.id}`" />
  </svg>
</template>
