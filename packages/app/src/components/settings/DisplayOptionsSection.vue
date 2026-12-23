<script setup lang="ts">
import type { DisplayOptions, DisplaySection } from '../../state/display-options'
import ActionButton from '@antfu/design/components/Action/ActionButton.vue'
import FormCheckbox from '@antfu/design/components/Form/FormCheckbox.vue'
import FormNumberInput from '@antfu/design/components/Form/FormNumberInput.vue'
import FormTextInput from '@antfu/design/components/Form/FormTextInput.vue'
import { computed } from 'vue'
import { DEFAULT_DISPLAY_OPTIONS, displayOverrides, resetDisplayOptions, setDisplayOption } from '../../state/display-options'
import { DISPLAY_FIELDS } from './display-fields'

const props = defineProps<{
  section: DisplaySection
}>()

const fields = computed(() => Object.entries(DISPLAY_FIELDS[props.section]).map(([key, field]) => ({ key, ...field })))
const controls = computed(() => fields.value.filter(field => field.type !== 'check'))
const checks = computed(() => fields.value.filter(field => field.type === 'check'))

const defaults = computed(() => DEFAULT_DISPLAY_OPTIONS[props.section] as Record<string, unknown>)
const overrides = computed(() => (displayOverrides.value[props.section] ?? {}) as Record<string, unknown>)

function set(key: string, value: unknown) {
  setDisplayOption(props.section, key as keyof DisplayOptions[DisplaySection], value as never)
}
</script>

<template>
  <div>
    <div class="mb-2 min-h-7 flex items-center justify-between gap-2">
      <h3 class="text-sm color-base font-medium">
        {{ $t(`settings.display.${section}`) }}
      </h3>
      <ActionButton v-if="Object.keys(overrides).length" size="sm" icon="i-ph:arrow-counter-clockwise" @click="resetDisplayOptions(section)">
        {{ $t('settings.display.reset') }}
      </ActionButton>
    </div>
    <div class="grid gap-3 sm:grid-cols-2">
      <label v-for="field in controls" :key="field.key" class="min-w-0 flex flex-col gap-1">
        <span class="text-xs op-fade">{{ $t(`settings.display.${field.key}`) }}</span>
        <!-- Native, like `SyntaxThemeSettingsSection`. The values are Pierre's own names for them, so they stay untranslated. -->
        <select
          v-if="field.type === 'select'"
          :value="overrides[field.key] ?? defaults[field.key]"
          class="h-9 w-full border border-base rounded bg-raised px-2 text-sm color-base outline-none transition focus-visible:ring-2 focus-visible:ring-primary-500/40"
          @change="set(field.key, ($event.target as HTMLSelectElement).value)"
        >
          <option v-for="choice in field.choices" :key="choice" :value="choice">
            {{ choice }}
          </option>
        </select>
        <FormNumberInput
          v-else-if="field.type === 'number'"
          :model-value="overrides[field.key] as number"
          :placeholder="String(defaults[field.key])"
          :min="field.min"
          :max="field.max"
          :controls="false"
          class="text-sm"
          @update:model-value="set(field.key, $event)"
        />
        <FormTextInput
          v-else-if="field.type === 'text'"
          :model-value="(overrides[field.key] as string) ?? ''"
          :placeholder="field.placeholder"
          class="text-sm"
          @update:model-value="set(field.key, $event || undefined)"
        />
      </label>
    </div>
    <div v-if="checks.length" class="mt-4 flex flex-col items-start gap-2">
      <FormCheckbox
        v-for="field in checks"
        :key="field.key"
        :model-value="(overrides[field.key] ?? defaults[field.key]) as boolean"
        :label="$t(`settings.display.${field.key}`)"
        @update:model-value="set(field.key, $event)"
      />
    </div>
  </div>
</template>
