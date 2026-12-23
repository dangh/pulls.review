import { computed, shallowRef, watch } from 'vue'
import { treeDisplay } from './display-options'

// Loaded only once one of its icon sets is picked: the sprite alone is most of what this app needs from it.
const trees = shallowRef<typeof import('@pierre/trees')>()
watch(() => treeDisplay.value.icons !== 'catppuccin', async (enabled) => {
  if (enabled)
    trees.value ??= await import('@pierre/trees')
}, { immediate: true })

/** The picked set's `<symbol>`s; `TreeFileIcon` refers to them by id. */
export const treeIconSprite = computed(() => treeDisplay.value.icons === 'catppuccin' ? undefined : trees.value?.getBuiltInSpriteSheet(treeDisplay.value.icons))

const resolver = computed(() => treeDisplay.value.icons === 'catppuccin'
  ? undefined
  : trees.value?.createFileTreeIconResolver({ set: treeDisplay.value.icons, colored: treeDisplay.value.coloredIcons }))

// Pierre's palette and token colors, from its tree stylesheet, which only applies inside its own shadow root.
const PALETTE: Record<string, { color: string, tokens: string }> = {
  red: { color: 'light-dark(#d52c36, #ff6762)', tokens: 'javascript-test typescript-test npm postcss ruby svelte yml' },
  vermilion: { color: 'light-dark(#ff8c5b, #d5512f)', tokens: 'git objc rolldown' },
  orange: { color: 'light-dark(#d47628, #ffa359)', tokens: 'pnpm claude html json rust svg swift zig zip' },
  yellow: { color: 'light-dark(#d5a910, #ffd452)', tokens: 'babel browserslist javascript' },
  green: { color: 'light-dark(#199f43, #5ecc71)', tokens: 'vitest drizzle nuxt bash markdown svgo vue' },
  teal: { color: 'light-dark(#17a5af, #64d1db)', tokens: 'mcp prettier table' },
  cyan: { color: 'light-dark(#1ca1c7, #68cdf2)', tokens: 'prisma go oxc react tailwind' },
  blue: { color: 'light-dark(#1a85d4, #69b1ff)', tokens: 'biome c cpp docker python typescript vscode webpack' },
  indigo: { color: 'light-dark(#693acf, #9d6afb)', tokens: 'prisma-legacy bootstrap css eslint terraform wasm' },
  purple: { color: 'light-dark(#a631be, #d568ea)', tokens: 'csharp elixir mise astro database vite' },
  pink: { color: 'light-dark(#d32a61, #ff678d)', tokens: 'kotlin graphql image sass' },
  mauve: { color: 'light-dark(#594c5b, #79697b)', tokens: 'bun' },
}
const TOKEN_COLORS = new Map(Object.values(PALETTE).flatMap(({ color, tokens }) => tokens.split(' ').map(token => [token, color] as const)))
const GRAY = 'light-dark(#84848a, #adadb1)'

export function treeFileIcon(path: string): { id: string, color: string } | undefined {
  const icon = resolver.value?.resolveIcon('file-tree-icon-file', path)
  if (!icon)
    return
  return { id: icon.name, color: (treeDisplay.value.coloredIcons && TOKEN_COLORS.get(icon.token ?? '')) || GRAY }
}
