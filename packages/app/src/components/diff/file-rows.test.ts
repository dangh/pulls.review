import type { FileChange } from '@pulls.review/core/types'
import { describe, expect, it } from 'vitest'
import { fileRows, stickyFolders } from './file-rows'

function file(path: string): FileChange {
  return { path, status: 'modified', additions: 1, deletions: 1, isBinary: false, sha: path, hunks: [] }
}

function outline(rows: ReturnType<typeof fileRows>) {
  return rows.map(row => `${'  '.repeat(row.depth)}${row.type === 'folder' ? `${row.name}/` : row.name}`)
}

describe('fileRows', () => {
  it('keeps the diff order in the tree, placing each folder where its first file appears', () => {
    const files = ['z.ts', 'src/b.ts', 'docs/x.md', 'src/a.ts'].map(file)

    expect(outline(fileRows(files, ['old.ts'], 'tree'))).toEqual([
      'z.ts',
      'src/',
      '  b.ts',
      '  a.ts',
      'docs/',
      '  x.md',
      'old.ts',
    ])
  })

  it('collapses single-child folder chains', () => {
    expect(outline(fileRows(['a/b/c.ts', 'a/b/d.ts'].map(file), [], 'tree'))).toEqual([
      'a/b/',
      '  c.ts',
      '  d.ts',
    ])
  })

  it('lists full paths flat in the exact diff order', () => {
    const rows = fileRows(['z.ts', 'src/b.ts', 'docs/x.md', 'src/a.ts'].map(file), ['old.ts'], 'list')

    expect(outline(rows)).toEqual(['z.ts', 'src/b.ts', 'docs/x.md', 'src/a.ts', 'old.ts'])
    expect(rows.at(-1)!.type).toBe('missing')
  })

  it('keeps every folder of a chain when not flattening', () => {
    expect(outline(fileRows(['a/b/c.ts'].map(file), [], 'tree', { flatten: false }))).toEqual(['a/', '  b/', '    c.ts'])
  })

  it('leaves out what is under a collapsed folder, still counting its files', () => {
    const rows = fileRows(['a/x.ts', 'a/b/y.ts', 'z.ts'].map(file), [], 'tree', { isCollapsed: ({ depth }) => depth === 0 })
    expect(outline(rows)).toEqual(['a/', 'z.ts'])
    expect(rows[0]).toMatchObject({ collapsed: true, files: [{ path: 'a/x.ts' }, { path: 'a/b/y.ts' }] })
  })
})

describe('stickyFolders', () => {
  const rows = fileRows(['a/b/1.ts', 'a/b/2.ts', 'a/3.ts', 'z.ts'].map(file), [], 'tree')

  it('pins the ancestors of the first row still in view', () => {
    // a/ > b/ > 1.ts, 2.ts; 3.ts; z.ts
    expect(stickyFolders(rows, 0)).toEqual([])
    expect(stickyFolders(rows, 1).map(row => row.name)).toEqual(['a', 'b'])
    expect(stickyFolders(rows, 3).map(row => row.name)).toEqual(['a'])
    expect(stickyFolders(rows, 5)).toEqual([])
  })
})
