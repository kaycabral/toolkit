import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export type TokenMap = Record<string, string>

/** Reads the published `tokens.css` of @cbrl/design, so swatches never drift from the DS. */
function readTokensCss(): string {
  // Resolved from the app root at build time (the DS is a workspace dependency).
  return readFileSync(join(process.cwd(), 'node_modules/@cbrl/design/dist/tokens.css'), 'utf8')
}

function block(css: string, selector: string): TokenMap {
  const start = css.indexOf(`${selector} {`)
  if (start === -1) return {}
  const end = css.indexOf('\n}', start)
  const body = css.slice(start, end).replace(/\/\*[\s\S]*?\*\//g, '')
  const map: TokenMap = {}
  for (const match of body.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
    const [, name, value] = match
    if (name && value) map[name] = value.trim()
  }
  return map
}

let cache: { light: TokenMap; dark: TokenMap } | undefined

export function getColorTokens() {
  if (!cache) {
    const css = readTokensCss()
    cache = { light: block(css, ':root'), dark: block(css, '.dark') }
  }
  return cache
}
