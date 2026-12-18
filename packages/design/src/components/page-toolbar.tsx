import type * as React from 'react'

import { cn } from '../lib/cn'

type PageToolbarProps = React.ComponentProps<'div'> & {
  /** Start side: typically pill `Tabs` (Todos | Meus | Compartilhados). */
  start?: React.ReactNode
}

/**
 * The row under a page title, as in Claude's Projetos/Artefatos/Agendados:
 * pill tabs on the start side and a toolbar (search, filter, sort, view
 * toggle, primary pill button) on the end side. `children` is the end side.
 */
function PageToolbar({ start, children, className, ...props }: PageToolbarProps) {
  return (
    <div
      data-slot="page-toolbar"
      className={cn('flex flex-wrap items-center justify-between gap-2', className)}
      {...props}
    >
      {start ? (
        <div data-slot="page-toolbar-start" className="flex min-w-0 items-center gap-2">
          {start}
        </div>
      ) : null}
      {children ? (
        // Phones: the end side takes the whole row, so a search field fills
        // the screen's width instead of shrinking to its content.
        <div
          data-slot="page-toolbar-end"
          className="ms-auto flex items-center justify-end gap-1 max-md:min-w-0 max-md:flex-1"
        >
          {children}
        </div>
      ) : null}
    </div>
  )
}

export { PageToolbar, type PageToolbarProps }
