import baseConfig from '@cbrl/eslint-config'

// The design package defines the primitives, so the app-facing drift gate
// does not apply here.
export default [
  ...baseConfig,
  { ignores: ['dist/**', 'coverage/**'] },
  { rules: { 'cbrl/no-design-drift': 'off' } },
]
