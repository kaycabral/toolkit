import { RuleTester } from 'eslint'
import { test } from 'node:test'

import { noDesignDrift } from './no-design-drift.mjs'

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
})

test('no-design-drift', () => {
  ruleTester.run('no-design-drift', noDesignDrift, {
    valid: [
      '<div className="bg-card text-muted-foreground border-border" />',
      '<div className="bg-interactive text-interactive-foreground hover:bg-interactive-hover" />',
      '<div className="w-[calc(100%-2rem)] grid-cols-[1fr_auto] text-xs" />',
      'cn("bg-chart-1 text-ui", active && "ring-interactive")',
      // Not a class context: data maps may hold raw colors.
      'const BRAND = { wa: "#25d366", bg: "bg-blue-500" }',
      '<div className="bg-white text-black" />',
    ],
    invalid: [
      { code: '<div className="bg-blue-500" />', errors: [{ messageId: 'palette' }] },
      {
        code: '<div className="hover:text-gray-600/80 p-2" />',
        errors: [{ messageId: 'palette' }],
      },
      {
        code: '<div className={`p-2 ${x ? "border-emerald-200" : ""}`} />',
        errors: [{ messageId: 'palette' }],
      },
      { code: 'cn("p-2", ok && "bg-rose-50")', errors: [{ messageId: 'palette' }] },
      { code: '<div className="bg-[#fff]" />', errors: [{ messageId: 'arbitraryColor' }] },
      { code: 'cva("text-[oklch(0.5_0_0)]")', errors: [{ messageId: 'arbitraryColor' }] },
      { code: '<p className="text-[13px]" />', errors: [{ messageId: 'arbitraryFontSize' }] },
      { code: 'cn(["md:text-[0.7rem]"])', errors: [{ messageId: 'arbitraryFontSize' }] },
      {
        code: 'cva("", { variants: { a: { x: "bg-sky-100" } } })',
        errors: [{ messageId: 'palette' }],
      },
    ],
  })
})
