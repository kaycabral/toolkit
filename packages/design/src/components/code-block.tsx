'use client'

import { CheckIcon, CopyIcon } from 'lucide-react'
import * as React from 'react'

import { cn } from '../lib/cn'
import { Button } from './button'

type CodeBlockProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  code: string
  /** Label in the header ("tsx", "bash"). */
  language?: string
  copyLabel?: string
  copiedLabel?: string
}

/** Code block with a header (language label + copy button), as in Claude's answers. */
function CodeBlock({
  code,
  language,
  copyLabel = 'Copiar',
  copiedLabel = 'Copiado',
  className,
  ...props
}: CodeBlockProps) {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])
  const copy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
  }
  return (
    <div
      data-slot="code-block"
      className={cn(
        'bg-sunken border-border-subtle my-4 overflow-hidden rounded-lg border',
        className,
      )}
      {...props}
    >
      <div className="text-muted-foreground flex h-9 items-center justify-between ps-4 pe-1.5 text-xs">
        <span data-slot="code-block-language">{language}</span>
        <Button variant="ghost" size="xs" onClick={() => void copy()}>
          {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
          {copied ? copiedLabel : copyLabel}
        </Button>
      </div>
      <pre className="m-0 overflow-x-auto px-4 pb-4 font-mono text-sm leading-6">
        <code>{code}</code>
      </pre>
    </div>
  )
}

export { CodeBlock, type CodeBlockProps }
