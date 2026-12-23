import type { DiffIndicators, HunkSeparators, LineDiffTypes } from '@pierre/diffs'
import type { FileTreeBuiltInIconSet, FileTreeDensityKeyword, FileTreeSearchBlurBehavior, FileTreeSearchMode } from '@pierre/trees'
import { useLocalStorage } from '@vueuse/core'
import * as v from 'valibot'
import { computed } from 'vue'

export const LINE_DIFF_TYPES = ['word-alt', 'word-line', 'word', 'char', 'none'] as const satisfies LineDiffTypes[]
export const DIFF_INDICATORS = ['bars', 'classic', 'none'] as const satisfies DiffIndicators[]
/** `github` is ours: Pierre's `line-info-basic`, styled like GitHub's blue expander rows. */
export const HUNK_SEPARATORS = ['line-info', 'line-info-basic', 'metadata', 'simple', 'github'] as const satisfies (HunkSeparators | 'github')[]
export const LINE_HOVER_HIGHLIGHTS = ['disabled', 'both', 'number', 'line'] as const
/** `theme` derives the added/removed colors from the syntax theme, `github` uses GitHub's own. */
export const CHANGE_COLORS = ['theme', 'github'] as const
export const TREE_DENSITIES = ['default', 'compact', 'relaxed'] as const satisfies FileTreeDensityKeyword[]
/** A number is how many folder levels start open. */
export const TREE_EXPANSIONS = ['open', 'closed', '1', '2', '3'] as const
export const TREE_SEARCH_MODES = ['hide-non-matches', 'collapse-non-matches', 'expand-matches'] as const satisfies FileTreeSearchMode[]
export const TREE_SEARCH_BLUR_BEHAVIORS = ['retain', 'close'] as const satisfies FileTreeSearchBlurBehavior[]
/** `catppuccin` is the app's own icon set; the others are the ones `@pierre/trees` ships. */
export const TREE_ICONS = ['catppuccin', 'minimal', 'standard', 'complete'] as const satisfies ('catppuccin' | FileTreeBuiltInIconSet)[]
export const TREE_POSITIONS = ['left', 'right'] as const

const integer = (min: number, max = Number.MAX_SAFE_INTEGER) => v.pipe(v.number(), v.integer(), v.minValue(min), v.maxValue(max))
/** Ends up in a CSS custom property, so nothing that could close the declaration. */
const fontText = v.pipe(v.string(), v.maxLength(300), v.regex(/^[^;{}<>]*$/))

/** A missing or invalid stored value (hand-edited, or dropped by a later release) reads as the default. */
function option<const T extends v.GenericSchema>(schema: T, fallback: v.InferOutput<T>) {
  return v.fallback(v.optional(schema, fallback as never), fallback as never)
}

const sections = {
  diff: v.object({
    lineDiffType: option(v.picklist(LINE_DIFF_TYPES), 'word-alt'),
    diffIndicators: option(v.picklist(DIFF_INDICATORS), 'bars'),
    hunkSeparators: option(v.picklist(HUNK_SEPARATORS), 'line-info'),
    changeColors: option(v.picklist(CHANGE_COLORS), 'theme'),
    lineHoverHighlight: option(v.picklist(LINE_HOVER_HIGHLIGHTS), 'disabled'),
    disableBackground: option(v.boolean(), false),
    disableLineNumbers: option(v.boolean(), false),
    hideWhitespace: option(v.boolean(), false),
    expandUnchanged: option(v.boolean(), false),
    stickyHeader: option(v.boolean(), true),
    expansionLineCount: option(integer(1), 100),
    collapsedContextThreshold: option(integer(0), 1),
    fileGap: option(integer(0, 200), 8),
    maxLineDiffLength: option(integer(1), 1000),
    tokenizeMaxLineLength: option(integer(1), 1000),
    tokenizeMaxLength: option(integer(1), 100_000),
  }),
  tree: v.object({
    position: option(v.picklist(TREE_POSITIONS), 'left'),
    density: option(v.picklist(TREE_DENSITIES), 'default'),
    initialExpansion: option(v.picklist(TREE_EXPANSIONS), 'open'),
    icons: option(v.picklist(TREE_ICONS), 'catppuccin'),
    coloredIcons: option(v.boolean(), true),
    showGitStatus: option(v.boolean(), true),
    flattenEmptyDirectories: option(v.boolean(), true),
    stickyFolders: option(v.boolean(), false),
    search: option(v.boolean(), false),
    searchMode: option(v.picklist(TREE_SEARCH_MODES), 'hide-non-matches'),
    searchBlurBehavior: option(v.picklist(TREE_SEARCH_BLUR_BEHAVIORS), 'retain'),
  }),
  fonts: v.object({
    codeFontFamily: option(fontText, ''),
    codeFontSize: option(integer(8, 32), 13),
    codeFontFeatures: option(fontText, ''),
    uiFontFamily: option(fontText, ''),
  }),
}

export type DisplayOptions = { [S in keyof typeof sections]: v.InferOutput<typeof sections[S]> }
export type DisplaySection = keyof DisplayOptions
export type DiffDisplayOptions = DisplayOptions['diff']
export type TreeDisplayOptions = DisplayOptions['tree']
export type FontDisplayOptions = DisplayOptions['fonts']

type Overrides = { [S in DisplaySection]?: Partial<DisplayOptions[S]> }

function parseSection<S extends DisplaySection>(section: S, value: unknown): DisplayOptions[S] {
  const isRecord = typeof value === 'object' && value !== null && !Array.isArray(value)
  return v.parse(sections[section], isRecord ? value : {}) as DisplayOptions[S]
}

/**
 * Only what the user changed, so a later change of a default reaches everyone who never
 * touched that option. A shared app-wide preference, like `layout.ts`.
 */
export const displayOverrides = useLocalStorage<Overrides>('diffs:display', {})

export const DEFAULT_DISPLAY_OPTIONS: DisplayOptions = {
  diff: parseSection('diff', {}),
  tree: parseSection('tree', {}),
  fonts: parseSection('fonts', {}),
}

export const diffDisplay = computed(() => parseSection('diff', displayOverrides.value.diff))
export const treeDisplay = computed(() => parseSection('tree', displayOverrides.value.tree))
export const fontDisplay = computed(() => parseSection('fonts', displayOverrides.value.fonts))

/** Stores one option; `undefined` goes back to the default. An invalid value is ignored and returns `false`. */
export function setDisplayOption<S extends DisplaySection, K extends keyof DisplayOptions[S]>(
  section: S,
  key: K,
  value: DisplayOptions[S][K] | undefined,
): boolean {
  const { [key]: _, ...rest } = { ...displayOverrides.value[section] } as DisplayOptions[S]
  if (value !== undefined && parseSection(section, { [key]: value })[key] !== value)
    return false
  displayOverrides.value = {
    ...displayOverrides.value,
    [section]: value === undefined ? rest : { ...rest, [key]: value },
  }
  return true
}

export function resetDisplayOptions(section: DisplaySection): void {
  const { [section]: _, ...rest } = displayOverrides.value
  displayOverrides.value = rest
}
