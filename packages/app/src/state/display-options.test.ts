import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

// The singleton reads localStorage at import time (see `syntax-theme.test.ts`).
async function load(stored?: unknown) {
  if (stored !== undefined)
    localStorage.setItem('diffs:display', JSON.stringify(stored))
  vi.resetModules()
  return import('./display-options')
}

describe('display options', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('stores only the options the user changed', async () => {
    const { diffDisplay, setDisplayOption } = await load()
    expect(diffDisplay.value).toMatchObject({ lineDiffType: 'word-alt', stickyHeader: true })
    setDisplayOption('diff', 'lineDiffType', 'char')
    await nextTick()
    expect(diffDisplay.value.lineDiffType).toBe('char')
    expect(JSON.parse(localStorage.getItem('diffs:display')!)).toEqual({ diff: { lineDiffType: 'char' } })
  })

  it('goes back to the default on undefined and on reset', async () => {
    const { displayOverrides, fontDisplay, resetDisplayOptions, setDisplayOption, treeDisplay } = await load({ fonts: { codeFontSize: 16 }, tree: { icons: 'complete' } })
    expect(fontDisplay.value.codeFontSize).toBe(16)
    setDisplayOption('fonts', 'codeFontSize', undefined)
    expect(fontDisplay.value.codeFontSize).toBe(13)
    resetDisplayOptions('tree')
    expect(treeDisplay.value.icons).toBe('catppuccin')
    expect(displayOverrides.value).toEqual({ fonts: {} })
  })

  it('falls back per option on invalid stored values and keeps the valid ones', async () => {
    const { diffDisplay, fontDisplay, treeDisplay } = await load({
      diff: { hunkSeparators: 'custom', expansionLineCount: 0, disableBackground: true, unknown: 1 },
      tree: 'broken',
      fonts: { codeFontFamily: 'x; } body { display: none' },
    })
    expect(diffDisplay.value).toMatchObject({ hunkSeparators: 'line-info', expansionLineCount: 100, disableBackground: true })
    expect(diffDisplay.value).not.toHaveProperty('unknown')
    expect(treeDisplay.value.density).toBe('default')
    expect(fontDisplay.value.codeFontFamily).toBe('')
  })

  it('refuses to store an invalid value', async () => {
    const { displayOverrides, setDisplayOption } = await load()
    expect(setDisplayOption('fonts', 'codeFontSize', 3)).toBe(false)
    expect(setDisplayOption('fonts', 'codeFontFamily', 'a}b')).toBe(false)
    expect(displayOverrides.value).toEqual({})
  })
})
