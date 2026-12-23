<script setup lang="ts">
import type { FileChange } from '@pulls.review/core/types'
import type { DiffsStore } from '../../stores/types'
import type { FileRow } from './file-rows'
import DisplayFileIcon from '@antfu/design/components/Display/DisplayFileIcon.vue'
import ReviewCheckbox from './ReviewCheckbox.vue'

const props = defineProps<{
  store: DiffsStore
  row: FileRow
}>()

const emit = defineEmits<{
  toggle: []
}>()

function folderStatus(files: FileChange[]): 'reviewed' | 'partial' | 'unreviewed' {
  const reviewedCount = files.filter(file => props.store.reviewed.has(file.sha)).length
  if (reviewedCount === 0)
    return 'unreviewed'
  return reviewedCount === files.length ? 'reviewed' : 'partial'
}
</script>

<template>
  <ReviewCheckbox
    :status="folderStatus(row.files!)"
    :aria-label="$t('file.markFolderReviewed', { name: row.name })"
    @update="store.setReviewed(row.files!.map(file => file.sha), $event)"
  />
  <button type="button" class="min-w-0 flex flex-1 items-center gap-1.5 text-left op-fade" :aria-expanded="!row.collapsed" @click="emit('toggle')">
    <DisplayFileIcon directory :open="!row.collapsed" :path="row.name" class="shrink-0" />
    <span class="truncate">{{ row.name }}</span>
    <span v-if="row.collapsed" class="i-ph:caret-right shrink-0 text-xs op-mute" aria-hidden="true" />
  </button>
</template>
