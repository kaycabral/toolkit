// Layer: design-system conformance. App markup must use @cbrl/design tokens
// and type scale, not Tailwind palette colors or arbitrary colors/font sizes.
// The design package itself (which defines the primitives) turns this off in
// its own eslint.config.

import { GLOB_TSX } from '../globs.mjs'
import { cbrlPlugin } from '../plugin.mjs'

export const designConformance = [
  {
    files: [GLOB_TSX],
    plugins: { cbrl: cbrlPlugin },
    rules: {
      'cbrl/no-design-drift': 'error',
    },
  },
]
