import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DisplayOptionsSection from './DisplayOptionsSection.vue'

const meta: Meta<typeof DisplayOptionsSection> = {
  title: 'Settings/DisplayOptionsSection',
  component: DisplayOptionsSection,
}
export default meta

type Story = StoryObj<typeof DisplayOptionsSection>

export const Diff: Story = { args: { section: 'diff' } }
export const Tree: Story = { args: { section: 'tree' } }
export const Fonts: Story = { args: { section: 'fonts' } }
