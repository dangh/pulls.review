import type { DisplayOptions, DisplaySection } from '../../state/display-options'
import {
  CHANGE_COLORS,
  DIFF_INDICATORS,
  HUNK_SEPARATORS,
  LINE_DIFF_TYPES,
  LINE_HOVER_HIGHLIGHTS,
  TREE_DENSITIES,
  TREE_EXPANSIONS,
  TREE_ICONS,
  TREE_POSITIONS,
  TREE_SEARCH_BLUR_BEHAVIORS,
  TREE_SEARCH_MODES,
} from '../../state/display-options'

export type DisplayField
  = | { type: 'select', choices: readonly string[] }
    | { type: 'number', min: number, max?: number }
    | { type: 'check' }
    | { type: 'text', placeholder: string }

/** The control each option gets in Settings, in display order. */
export const DISPLAY_FIELDS: { [S in DisplaySection]: Record<keyof DisplayOptions[S], DisplayField> } = {
  diff: {
    lineDiffType: { type: 'select', choices: LINE_DIFF_TYPES },
    diffIndicators: { type: 'select', choices: DIFF_INDICATORS },
    hunkSeparators: { type: 'select', choices: HUNK_SEPARATORS },
    changeColors: { type: 'select', choices: CHANGE_COLORS },
    lineHoverHighlight: { type: 'select', choices: LINE_HOVER_HIGHLIGHTS },
    expansionLineCount: { type: 'number', min: 1 },
    collapsedContextThreshold: { type: 'number', min: 0 },
    fileGap: { type: 'number', min: 0, max: 200 },
    maxLineDiffLength: { type: 'number', min: 1 },
    tokenizeMaxLineLength: { type: 'number', min: 1 },
    tokenizeMaxLength: { type: 'number', min: 1 },
    disableBackground: { type: 'check' },
    disableLineNumbers: { type: 'check' },
    stickyHeader: { type: 'check' },
    hideWhitespace: { type: 'check' },
    expandUnchanged: { type: 'check' },
  },
  tree: {
    position: { type: 'select', choices: TREE_POSITIONS },
    density: { type: 'select', choices: TREE_DENSITIES },
    initialExpansion: { type: 'select', choices: TREE_EXPANSIONS },
    icons: { type: 'select', choices: TREE_ICONS },
    searchMode: { type: 'select', choices: TREE_SEARCH_MODES },
    searchBlurBehavior: { type: 'select', choices: TREE_SEARCH_BLUR_BEHAVIORS },
    search: { type: 'check' },
    coloredIcons: { type: 'check' },
    showGitStatus: { type: 'check' },
    flattenEmptyDirectories: { type: 'check' },
    stickyFolders: { type: 'check' },
  },
  fonts: {
    codeFontFamily: { type: 'text', placeholder: 'SF Mono, Monaco, Consolas, monospace' },
    codeFontSize: { type: 'number', min: 8, max: 32 },
    codeFontFeatures: { type: 'text', placeholder: '"liga" 0, "ss01"' },
    uiFontFamily: { type: 'text', placeholder: 'system-ui, sans-serif' },
  },
}
