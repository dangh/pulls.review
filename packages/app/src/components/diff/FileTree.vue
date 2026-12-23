<script setup lang="ts">
import type { FileChange } from '@pulls.review/core/types'
import type { FileListLayout } from '../../state/file-list'
import type { DiffsStore } from '../../stores/types'
import type { ResolvedNote } from './group-utils'
import DisplayFilePath from '@antfu/design/components/Display/DisplayFilePath.vue'
import FormTextInput from '@antfu/design/components/Form/FormTextInput.vue'
import { useVirtualizer } from '@tanstack/vue-virtual'
import { computed, reactive, ref, useTemplateRef, watch } from 'vue'
import { treeDisplay } from '../../state/display-options'
import CriticalMark from './CriticalMark.vue'
import DiffStats from './DiffStats.vue'
import { fileRows, stickyFolders } from './file-rows'
import FileStatus from './FileStatus.vue'
import FileTreeFolder from './FileTreeFolder.vue'
import { fileIsCritical } from './group-utils'
import { reviewStatus } from './review-status'
import ReviewCheckbox from './ReviewCheckbox.vue'
import { isTestFile } from './test-files'
import TestMark from './TestMark.vue'
import TreeFileIcon from './TreeFileIcon.vue'

const props = defineProps<{
  store: DiffsStore
  files: FileChange[]
  /** Analysis notes by file sha, for the critical marker. */
  notes?: Map<string, ResolvedNote[]>
  /** Paths the analysis named that have since left the diff, shown as removed. */
  missing?: string[]
  /** Shas of the files currently scrolled into view. */
  filesVisible: string[]
  layout: FileListLayout
}>()

const emit = defineEmits<{
  navigate: [sha: string]
}>()

// Folders the user toggled; the rest follow the "folders start" setting.
const toggled = reactive(new Map<string, boolean>())
watch(() => treeDisplay.value.initialExpansion, () => toggled.clear())

const query = ref('')
const needle = computed(() => treeDisplay.value.search ? query.value.trim().toLowerCase() : '')
const matches = (path: string) => path.toLowerCase().includes(needle.value)

function isCollapsed({ key, depth, files }: { key: string, depth: number, files: FileChange[] }): boolean {
  const { initialExpansion, searchMode } = treeDisplay.value
  if (needle.value) {
    if (searchMode === 'hide-non-matches' || files.some(file => matches(file.path)))
      return false
    if (searchMode === 'collapse-non-matches')
      return true
  }
  const startsCollapsed = initialExpansion === 'closed' || (initialExpansion !== 'open' && depth >= Number(initialExpansion))
  return toggled.get(key) ?? startsCollapsed
}

const rows = computed(() => {
  const missing = props.missing ?? []
  // A flat list has no folders to collapse, so there every mode just filters.
  const hide = needle.value && (props.layout === 'list' || treeDisplay.value.searchMode === 'hide-non-matches')
  return fileRows(
    hide ? props.files.filter(file => matches(file.path)) : props.files,
    hide ? missing.filter(matches) : missing,
    props.layout,
    { flatten: treeDisplay.value.flattenEmptyDirectories, isCollapsed },
  )
})

function onSearchBlur() {
  if (treeDisplay.value.searchBlurBehavior === 'close')
    query.value = ''
}

function navigate(sha: string) {
  emit('navigate', sha)
  onSearchBlur()
}

function rowClass(file: FileChange | undefined): string {
  if (!file)
    return ''
  if (props.filesVisible.includes(file.sha))
    return 'bg-active'
  return isTestFile(file.path) ? 'bg-green:8' : ''
}

const ROW_HEIGHTS = { compact: 20, default: 24, relaxed: 32 }
const rowHeight = computed(() => ROW_HEIGHTS[treeDisplay.value.density])

const scrollElRef = useTemplateRef<HTMLDivElement>('scrollEl')

const virtualizer = useVirtualizer(computed(() => ({
  count: rows.value.length,
  getScrollElement: () => scrollElRef.value,
  estimateSize: () => rowHeight.value,
  overscan: 10,
})))
// The virtualizer keeps the sizes it estimated until told otherwise.
watch(rowHeight, () => virtualizer.value.measure())

const pinnedFolders = computed(() => treeDisplay.value.stickyFolders
  ? stickyFolders(rows.value, Math.floor((virtualizer.value.scrollOffset ?? 0) / rowHeight.value))
  : [])
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <FormTextInput
      v-if="treeDisplay.search"
      v-model="query"
      size="sm"
      icon="i-ph:funnel-duotone"
      class="shrink-0"
      :placeholder="$t('file.filter')"
      :aria-label="$t('file.filter')"
      clearable
      @focusout="onSearchBlur"
    />
    <!-- Keeps the focus in the filter on a click below it: losing it may clear the filter, and with it the clicked row. -->
    <div ref="scrollEl" class="min-h-0 flex-1 overflow-auto" @mousedown="treeDisplay.search && $event.preventDefault()">
      <div v-if="pinnedFolders.length" class="z-[1] sticky top-0 h-0">
        <div class="bg-base">
          <div
            v-for="row in pinnedFolders"
            :key="row.key"
            class="flex items-center gap-1.5 text-sm"
            :style="{ height: `${rowHeight}px`, paddingLeft: `${0.5 + row.depth}em` }"
          >
            <FileTreeFolder :store="store" :row="row" @toggle="toggled.set(row.key, !row.collapsed)" />
          </div>
        </div>
      </div>
      <div :style="{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }">
        <div
          v-for="row in virtualizer.getVirtualItems().map(item => ({ item, row: rows[item.index]! }))"
          :key="row.row.key"
          class="flex items-center gap-1.5 rounded text-sm"
          :class="rowClass(row.row.file)"
          :style="{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: `${row.item.size}px`,
            transform: `translateY(${row.item.start}px)`,
            paddingLeft: `${0.5 + row.row.depth}em`,
          }"
        >
          <FileTreeFolder v-if="row.row.type === 'folder'" :store="store" :row="row.row" @toggle="toggled.set(row.row.key, !row.row.collapsed)" />
          <template v-else-if="row.row.file">
            <ReviewCheckbox
              :status="reviewStatus(store, row.row.file)"
              :aria-label="$t('file.markReviewed')"
              @update="store.setReviewed([row.row.file.sha], $event)"
            />
            <button
              type="button"
              class="min-w-0 flex flex-1 items-center gap-1.5 text-left"
              :title="reviewStatus(store, row.row.file) === 'changed' ? $t('file.changedSinceReviewed') : undefined"
              @click="navigate(row.row.file.sha)"
            >
              <TreeFileIcon :path="row.row.file.path" />
              <DisplayFilePath :path="row.row.name" :dim="layout === 'list'" :icon="treeDisplay.icons === 'catppuccin'" class="min-w-0 flex-1" />
              <TestMark v-if="isTestFile(row.row.file.path)" class="text-sm" />
              <CriticalMark v-if="fileIsCritical(notes?.get(row.row.file.sha))" class="text-sm" />
              <DiffStats :additions="row.row.file.additions" :deletions="row.row.file.deletions" />
              <FileStatus v-if="treeDisplay.showGitStatus" :status="row.row.file.status" />
            </button>
          </template>
          <template v-else-if="row.row.type === 'missing'">
            <span class="w-4 shrink-0" aria-hidden="true" />
            <span class="min-w-0 flex flex-1 items-center gap-1.5 op-50" :title="$t('file.noLongerInDiff')">
              <DisplayFilePath :path="row.row.name" :dim="layout === 'list'" class="min-w-0 flex-1 line-through" />
              <span class="shrink-0 text-xs">{{ $t('file.removed') }}</span>
            </span>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>
