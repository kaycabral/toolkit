import type * as React from 'react'

import { cn } from '../lib/cn'

/**
 * Long-form text container (rendered markdown, help pages), styled with the
 * DS tokens as Claude's answers: headings, paragraphs, lists, links in the
 * interactive accent, inline code, blockquotes, tables and rules.
 */
function Prose({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="prose"
      className={cn(
        'text-body text-foreground max-w-none leading-7',
        '[&>*:first-child]:mt-0 [&>*:last-child]:mb-0',
        '[&_h1]:font-display [&_h1]:text-display [&_h1]:mt-8 [&_h1]:mb-3 [&_h1]:font-semibold [&_h1]:tracking-tight',
        '[&_h2]:text-title [&_h2]:mt-7 [&_h2]:mb-2 [&_h2]:font-semibold [&_h2]:tracking-tight',
        '[&_h3]:text-body [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:font-semibold',
        '[&_h4]:mt-5 [&_h4]:mb-1 [&_h4]:font-semibold',
        '[&_p]:my-3',
        '[&_ul]:my-3 [&_ul]:list-disc [&_ul]:ps-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:ps-6 [&_li]:my-1 [&_li::marker]:text-muted-foreground',
        '[&_a]:text-interactive hover:[&_a]:text-interactive-hover [&_a]:underline [&_a]:underline-offset-4',
        '[&_strong]:font-semibold',
        '[&_:not(pre)>code]:bg-muted [&_:not(pre)>code]:rounded-sm [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.875em]',
        '[&_pre]:bg-sunken [&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:p-4 [&_pre]:font-mono [&_pre]:text-sm',
        '[&_blockquote]:border-border [&_blockquote]:text-muted-foreground [&_blockquote]:my-4 [&_blockquote]:border-s-2 [&_blockquote]:ps-4',
        '[&_hr]:border-border [&_hr]:my-6',
        '[&_table]:my-4 [&_table]:w-full [&_table]:border-collapse [&_table]:text-sm',
        '[&_th]:border-border [&_th]:border-b [&_th]:px-3 [&_th]:py-2 [&_th]:text-start [&_th]:font-medium',
        '[&_td]:border-border-subtle [&_td]:border-b [&_td]:px-3 [&_td]:py-2',
        '[&_img]:my-4 [&_img]:rounded-lg',
        className,
      )}
      {...props}
    />
  )
}

export { Prose }
