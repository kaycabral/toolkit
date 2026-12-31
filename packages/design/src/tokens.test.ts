import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(join(import.meta.dirname, 'tokens.css'), 'utf8')

function block(selector: string): string {
  const start = css.indexOf(`\n${selector} {`)
  const end = css.indexOf('\n}', start + 1)
  return css.slice(start, end)
}

function token(scope: string, name: string): string | undefined {
  return new RegExp(`--${name}:\\s*([^;]+);`).exec(scope)?.[1]?.trim()
}

function lightness(scope: string, name: string): number {
  return Number(/oklch\(([\d.]+)/.exec(token(scope, name) ?? '')?.[1])
}

// Surface hierarchy contract: cards and popups must stand out from the page.
describe('surface tokens', () => {
  it('light: gray page, darker sidebar, white card and popover', () => {
    const light = block(':root')
    expect(token(light, 'background')).toBe('oklch(0.982 0 0)')
    expect(token(light, 'sidebar')).toBe('oklch(0.964 0 0)')
    expect(token(light, 'card')).toBe('oklch(1 0 0)')
    expect(token(light, 'popover')).toBe('oklch(1 0 0)')
  })

  // Hover/active fills must differ from the surface they sit on, or the
  // feedback disappears (sidebar hover was invisible when both were 0.97).
  it.each([':root', '.dark'])('%s: hover fills and cards differ from their surface', (sel) => {
    const scope = block(sel)
    expect(token(scope, 'sidebar')).not.toBe(token(scope, 'sidebar-accent'))
    expect(token(scope, 'background')).not.toBe(token(scope, 'accent'))
    expect(token(scope, 'background')).not.toBe(token(scope, 'card'))
  })

  it('dark: popover lighter than card, card lighter than page', () => {
    const dark = block('.dark')
    expect(lightness(dark, 'popover')).toBeGreaterThan(lightness(dark, 'card'))
    expect(lightness(dark, 'card')).toBeGreaterThan(lightness(dark, 'background'))
  })

  it('dark: sunken below page, page below sidebar', () => {
    const dark = block('.dark')
    expect(lightness(dark, 'sunken')).toBeLessThan(lightness(dark, 'background'))
    expect(lightness(dark, 'background')).toBeLessThan(lightness(dark, 'sidebar'))
  })

  it.each([':root', '.dark'])(
    '%s defines interaction, brand, segmented and shadow tokens',
    (sel) => {
      const scope = block(sel)
      for (const n of [
        'interactive',
        'interactive-hover',
        'interactive-foreground',
        'border-subtle',
        'segmented-track',
        'segmented-thumb',
        'shadow-ambient',
        'sunken',
        'brand',
      ]) {
        expect(token(scope, n) ?? token(block(':root'), n)).toMatch(/^oklch\(/)
      }
      expect(token(scope, 'ring')).toBe(token(scope, 'interactive'))
    },
  )

  it('declares the elevation scale, easing and semantic type scale', () => {
    const theme = block('@theme')
    for (const n of ['shadow-sm', 'shadow-md', 'shadow-lg']) {
      expect(token(theme, n)).toMatch(/var\(--shadow-ambient\)/)
    }
    expect(token(theme, 'ease-standard')).toMatch(/^cubic-bezier/)
    for (const n of ['ui', 'body', 'input', 'title', 'display', 'hero']) {
      expect(token(theme, `text-${n}`)).toMatch(/rem$/)
      expect(token(theme, `text-${n}--line-height`)).toMatch(/rem$/)
    }
  })

  it('declares the popup elevation as a theme shadow', () => {
    expect(token(block('@theme'), 'shadow-popup')).toMatch(/rgb\(0 0 0/)
  })
})

describe('JS tokens export', () => {
  it('mirrors every :root color in tokens.css', async () => {
    const { tokens } = await import('./tokens')
    const light = block(':root')
    for (const [name, value] of Object.entries(tokens)) {
      const cssName = name
        .replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
        .replace(/(\D)(\d+)$/, '$1-$2')
      expect(token(light, cssName)).toBe(value.oklch)
      expect(value.hex).toMatch(/^#[0-9a-f]{6}$/)
    }
  })

  it.each([':root', '.dark'])('%s defines every semantic token', (sel) => {
    const scope = block(sel)
    for (const n of ['success', 'warning', 'info']) {
      for (const s of ['', '-foreground', '-muted', '-muted-foreground']) {
        expect(token(scope, `${n}${s}`)).toMatch(/^oklch\(/)
      }
    }
    expect(token(scope, 'positive')).toMatch(/^oklch\(/)
    expect(token(scope, 'negative')).toMatch(/^oklch\(/)
  })
})

// OKLCH -> sRGB hex (Björn Ottosson's matrices), to prove the JS hex values.
function oklchToHex(value: string): string {
  const [L = 0, C = 0, h = 0] = (/oklch\(([^)]+)\)/.exec(value)?.[1] ?? '').split(' ').map(Number)
  const a = C * Math.cos((h * Math.PI) / 180)
  const b = C * Math.sin((h * Math.PI) / 180)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
  return `#${linear
    .map((x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055))
    .map((x) =>
      Math.round(Math.min(1, Math.max(0, x)) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`
}

describe('categorical data palette', () => {
  const names = Array.from({ length: 13 }, (_, i) => `data-${i + 1}`)

  it.each([':root', '.dark'])('%s defines thirteen distinct data colors', (sel) => {
    const values = names.map((n) => token(block(sel), n))
    for (const v of values) expect(v).toMatch(/^oklch\(/)
    expect(new Set(values).size).toBe(13)
  })

  it('maps every data color to a Tailwind color', () => {
    const theme = block('@theme inline')
    for (const n of names) expect(token(theme, `color-${n}`)).toBe(`var(--${n})`)
  })

  it('exports the light values whose hex matches the oklch', async () => {
    const { tokens } = await import('./tokens')
    const data = Object.entries(tokens).filter(([name]) => /^data\d+$/.test(name))
    expect(data).toHaveLength(13)
    for (const [, t] of data) expect(oklchToHex(t.oklch)).toBe(t.hex)
  })
})

describe('phone (iOS) tokens', () => {
  it('declares the grouped-card and sheet radii', () => {
    const theme = block('@theme')
    expect(token(theme, 'radius-group')).toBe('1.5rem')
    expect(token(theme, 'radius-sheet')).toBe('1.75rem')
  })

  it('dark: list below sheet, sheet below its cards', () => {
    const dark = block('.dark')
    expect(lightness(dark, 'sunken')).toBeLessThan(lightness(dark, 'sheet'))
    expect(lightness(dark, 'sheet')).toBeLessThan(lightness(dark, 'sheet-raised'))
  })
})
