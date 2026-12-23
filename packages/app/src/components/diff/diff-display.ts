import type { FileDiffOptions, VirtualFileMetrics } from '@pierre/diffs'
import type { DiffDisplayOptions, FontDisplayOptions } from '../../state/display-options'
import { DEFAULT_DISPLAY_OPTIONS } from '../../state/display-options'

/**
 * GitHub's diff colors (Primer 11.10.0 `diffBlob-*` tokens), as Pierre's override variables.
 * https://unpkg.com/@primer/primitives@11.10.0/dist/css/functional/themes/light.css
 */
const GITHUB_COLOR_VARS = {
  '--diffs-bg-addition-override': 'light-dark(#dafbe1, #2ea04326)',
  '--diffs-bg-addition-emphasis-override': 'light-dark(#aceebb, #2ea04366)',
  '--diffs-bg-addition-number-override': 'light-dark(#aceebb, #3fb9504d)',
  '--diffs-bg-deletion-override': 'light-dark(#ffebe9, #f851491a)',
  '--diffs-bg-deletion-emphasis-override': 'light-dark(#ffcecb, #f8514966)',
  '--diffs-bg-deletion-number-override': 'light-dark(#ffcecb, #f851494d)',
  '--diffs-fg-number-override': 'light-dark(#59636e, #9198a1)',
  '--diffs-fg-number-addition-override': 'light-dark(#1f2328, #f0f6fc)',
  '--diffs-fg-number-deletion-override': 'light-dark(#1f2328, #f0f6fc)',
}

// Pierre mixes the overrides into the background (about 90% background), which would turn
// #dafbe1 nearly white: 0% makes the override the color itself. GitHub draws no seam
// between the gutter and the code either.
const GITHUB_CHANGE_CSS = `[data-background] [data-line-type^='change-'] { --mix-light: 0%; --mix-dark: 0%; }
[data-diff] { --diffs-gap-style: none; }`

const GITHUB_HUNK_HEIGHT = 24
const GITHUB_HUNK_CSS = `[data-diff] { --diffs-bg-separator: light-dark(#ddf4ff, #388bfd1a); }
[data-separator='line-info-basic'] { height: ${GITHUB_HUNK_HEIGHT}px; }
[data-expand-button] { background-color: light-dark(#b6e3ff, #0c2d6b); border-right: 0; }
[data-separator-content] { background-color: transparent; }`

/** The user's diff options as Pierre takes them. */
export function pierreDisplayOptions(diff: DiffDisplayOptions, canLoadFullFile: boolean) {
  const css: string[] = []
  if (diff.changeColors === 'github')
    css.push(GITHUB_CHANGE_CSS)
  if (diff.hunkSeparators === 'github')
    css.push(GITHUB_HUNK_CSS)
  return {
    lineDiffType: diff.lineDiffType,
    diffIndicators: diff.diffIndicators,
    hunkSeparators: diff.hunkSeparators === 'github' ? 'line-info-basic' : diff.hunkSeparators,
    lineHoverHighlight: diff.lineHoverHighlight,
    disableBackground: diff.disableBackground,
    disableLineNumbers: diff.disableLineNumbers,
    // Pierre throws on a patch-only diff it has no way to load the rest of (an uploaded one).
    expandUnchanged: diff.expandUnchanged && canLoadFullFile,
    expansionLineCount: diff.expansionLineCount,
    collapsedContextThreshold: diff.collapsedContextThreshold,
    maxLineDiffLength: diff.maxLineDiffLength,
    tokenizeMaxLineLength: diff.tokenizeMaxLineLength,
    tokenizeMaxLength: diff.tokenizeMaxLength,
    unsafeCSS: css.join('\n'),
  } satisfies FileDiffOptions<undefined, undefined>
}

/** Pierre's 20px rows at its 13px code, scaled to `fontSize`. */
function codeLineHeight(fontSize: number): number {
  return Math.round(fontSize * 20 / DEFAULT_DISPLAY_OPTIONS.fonts.codeFontSize)
}

/** The row heights the virtualizer estimates with; they must match what the CSS below renders. */
export function pierreMetrics(diff: DiffDisplayOptions, fonts: FontDisplayOptions): Partial<VirtualFileMetrics> {
  return {
    lineHeight: codeLineHeight(fonts.codeFontSize),
    ...(diff.hunkSeparators === 'github' ? { hunkSeparatorHeight: GITHUB_HUNK_HEIGHT } : {}),
  }
}

/** CSS for the page root; the custom properties inherit into every diff's shadow root. */
export function displayStyles(diff: DiffDisplayOptions, fonts: FontDisplayOptions): Record<string, string | undefined> {
  return {
    '--diffs-font-family': fonts.codeFontFamily.trim() || undefined,
    '--diffs-font-size': `${fonts.codeFontSize}px`,
    '--diffs-line-height': `${codeLineHeight(fonts.codeFontSize)}px`,
    '--diffs-font-features': fonts.codeFontFeatures.trim() || undefined,
    'fontFamily': fonts.uiFontFamily.trim() || undefined,
    ...(diff.changeColors === 'github' ? GITHUB_COLOR_VARS : {}),
  }
}
