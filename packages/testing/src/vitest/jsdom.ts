const noop = (): void => {}

class ResizeObserverStub {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

const ROOT_FONT_PX = 16
const WIDTH_FEATURE = /\(\s*(min-width|max-width)\s*:\s*([\d.]+)(px|rem|em)\s*\)/g
const WIDTH_RANGE = /\(\s*width\s*(<=|>=|<|>)\s*([\d.]+)(px|rem|em)\s*\)/g

function toPx(value: string, unit: string): number {
  return unit === 'px' ? Number(value) : Number(value) * ROOT_FONT_PX
}

function widthHolds(op: string, limit: number, width: number): boolean {
  if (op === '<') return width < limit
  if (op === '<=' || op === 'max-width') return width <= limit
  if (op === '>') return width > limit
  return width >= limit
}

/**
 * Viewport-width media queries evaluated against `window.innerWidth`, as a
 * browser would, so code can decide layout by `matchMedia` alone and a test
 * still picks phone or desktop by setting `innerWidth`. Any other feature
 * (color scheme, reduced motion, …) never matches.
 */
export function matchesWidthQuery(query: string, width: number): boolean {
  const conditions = [
    ...Array.from(query.matchAll(WIDTH_FEATURE), ([, feature = '', value = '', unit = '']) =>
      widthHolds(feature, toPx(value, unit), width),
    ),
    ...Array.from(query.matchAll(WIDTH_RANGE), ([, op = '', value = '', unit = '']) =>
      widthHolds(op, toPx(value, unit), width),
    ),
  ]
  const unknown = query
    .replace(WIDTH_FEATURE, '')
    .replace(WIDTH_RANGE, '')
    .replace(/\band\b|\bscreen\b|\ball\b|\s/g, '')
  return conditions.length > 0 && unknown === '' && conditions.every(Boolean)
}

function matchMediaStub(query: string): MediaQueryList {
  return {
    matches: typeof window === 'undefined' ? false : matchesWidthQuery(query, window.innerWidth),
    media: query,
    onchange: null,
    addEventListener: noop,
    removeEventListener: noop,
    addListener: noop,
    removeListener: noop,
    dispatchEvent: () => false,
  }
}

/**
 * Stub the browser APIs jsdom lacks but Radix primitives, sonner and
 * next-themes call: `ResizeObserver`, `matchMedia` (viewport-width queries
 * follow `window.innerWidth`; anything else never matches),
 * `Element#scrollIntoView` and the Pointer Capture API. Only missing APIs are
 * defined, so a real implementation or a test's own mock wins. Call it once
 * from the vitest `setupFiles` of a jsdom project.
 *
 * @example
 * ```ts
 * // vitest.setup.ts
 * import '@testing-library/jest-dom/vitest'
 * import { installJsdomPolyfills } from '@cbrl/testing/vitest/jsdom'
 *
 * installJsdomPolyfills()
 * ```
 */
export function installJsdomPolyfills(): void {
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = ResizeObserverStub
  }
  if (typeof globalThis.matchMedia !== 'function') {
    globalThis.matchMedia = matchMediaStub
  }
  if (typeof Element === 'undefined') return
  const proto = Element.prototype
  if (typeof proto.scrollIntoView !== 'function') proto.scrollIntoView = noop
  if (typeof proto.hasPointerCapture !== 'function') proto.hasPointerCapture = () => false
  if (typeof proto.setPointerCapture !== 'function') proto.setPointerCapture = noop
  if (typeof proto.releasePointerCapture !== 'function') proto.releasePointerCapture = noop
}
