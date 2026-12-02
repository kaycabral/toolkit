import baseConfig from '@cbrl/eslint-config'

export default [...baseConfig, { ignores: ['.source/**', 'next-env.d.ts'] }]
