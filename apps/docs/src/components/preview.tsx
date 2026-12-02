import { cn } from '@cbrl/design'
import type { ReactNode } from 'react'

type PreviewProps = {
  children: ReactNode
  /** Stack children vertically instead of wrapping them in a row. */
  stack?: boolean
  /** Center a single, larger example (cards, dialogs, menus). */
  center?: boolean
  /** Legend shown above the frame. */
  title?: string
  className?: string
}

/** Frame for a live example rendered with the real @cbrl/design. */
export function Preview({ children, stack, center, title, className }: PreviewProps) {
  return (
    <figure className="not-prose my-6">
      {title ? (
        <figcaption className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
          {title}
        </figcaption>
      ) : null}
      <div
        className={cn(
          'bg-background border-border-subtle text-foreground rounded-xl border p-6 shadow-sm',
          stack ? 'flex flex-col gap-4' : 'flex flex-wrap items-center gap-3',
          center && 'items-center justify-center',
          className,
        )}
      >
        {children}
      </div>
    </figure>
  )
}
