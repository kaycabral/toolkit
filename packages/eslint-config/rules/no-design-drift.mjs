// Custom rule: keeps app markup on @cbrl/design tokens.
//
// Flags, inside class strings (JSX `className`, and `cn`/`clsx`/`cva`/`twMerge`
// call arguments):
//   - Tailwind palette colors: `bg-blue-500`, `text-gray-600`, `border-emerald-200`
//   - arbitrary colors: `bg-[#fff]`, `text-[rgb(0,0,0)]`, `border-[oklch(...)]`
//   - arbitrary font sizes: `text-[13px]`, `text-[0.7rem]`
//
// Use semantic tokens instead (`bg-card`, `text-muted-foreground`,
// `bg-interactive`, `bg-chart-1`, …) and the type scale (`text-xs`, `text-ui`,
// `text-body`, `text-title`, …). Brand/data maps that genuinely need raw color
// belong in a `.ts` data module, not in markup.

const PALETTE =
  /(?:^|[\s:])(?:bg|text|border(?:-[trblxy])?|ring|ring-offset|outline|fill|stroke|from|via|to|divide|decoration|accent|caret|shadow)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}(?:\/\d+)?(?=$|\s)/
const ARBITRARY_COLOR = /-\[(?:#|rgba?\(|hsla?\(|oklch\(|color-mix\()/
const ARBITRARY_FONT_SIZE = /(?:^|[\s:])text-\[\d/

const CLASS_CALLEES = new Set(['cn', 'clsx', 'cva', 'twMerge', 'cx'])

function check(context, node, value) {
  if (typeof value !== 'string') return
  if (PALETTE.test(value)) context.report({ node, messageId: 'palette' })
  else if (ARBITRARY_COLOR.test(value)) context.report({ node, messageId: 'arbitraryColor' })
  else if (ARBITRARY_FONT_SIZE.test(value)) context.report({ node, messageId: 'arbitraryFontSize' })
}

// cva variant maps and `cn({ 'bg-x': cond })` objects: keys and values are classes.
function visitObject(context, node) {
  for (const p of node.properties) {
    if (p.type !== 'Property') continue
    if (p.key.type === 'Literal') check(context, p.key, p.key.value)
    visitStrings(context, p.value)
  }
}

function visitStrings(context, node) {
  if (!node) return
  switch (node.type) {
    case 'Literal':
      check(context, node, node.value)
      break
    case 'TemplateLiteral':
      for (const q of node.quasis) check(context, q, q.value.cooked)
      for (const e of node.expressions) visitStrings(context, e)
      break
    case 'ConditionalExpression':
      visitStrings(context, node.consequent)
      visitStrings(context, node.alternate)
      break
    case 'LogicalExpression':
      visitStrings(context, node.right)
      break
    case 'ArrayExpression':
      for (const el of node.elements) visitStrings(context, el)
      break
    case 'ObjectExpression':
      visitObject(context, node)
      break
    case 'JSXExpressionContainer':
      visitStrings(context, node.expression)
      break
    default:
      break
  }
}

export const noDesignDrift = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow Tailwind palette colors, arbitrary colors and arbitrary font sizes in app markup — use @cbrl/design tokens.',
      recommended: true,
    },
    schema: [],
    messages: {
      palette:
        'Tailwind palette color in markup. Use a @cbrl/design token (bg-card, text-muted-foreground, bg-interactive, bg-chart-N, bg-success-muted…).',
      arbitraryColor:
        'Arbitrary color value. Use a @cbrl/design token; raw brand/data colors belong in a .ts data module.',
      arbitraryFontSize:
        'Arbitrary font size. Use the type scale (text-xs, text-ui, text-body, text-title, text-display, text-hero).',
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name?.name !== 'className' || !node.value) return
        visitStrings(context, node.value)
      },
      CallExpression(node) {
        if (node.callee.type !== 'Identifier' || !CLASS_CALLEES.has(node.callee.name)) return
        for (const arg of node.arguments) visitStrings(context, arg)
      },
    }
  },
}
