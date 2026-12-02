import { Step, Steps } from 'fumadocs-ui/components/steps'
import defaultMdxComponents from 'fumadocs-ui/mdx'
import type { MDXComponents } from 'mdx/types'

import { ColorTokens } from './color-tokens'
import { Do, DoDont, Dont } from './do-dont'
import { Preview } from './preview'

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    Preview,
    DoDont,
    Do,
    Dont,
    ColorTokens,
    Steps,
    Step,
    ...components,
  }
}
