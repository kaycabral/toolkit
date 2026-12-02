'use client'

import { XIcon } from 'lucide-react'
import type * as React from 'react'

import { cn } from '../lib/cn'
import { Button } from './button'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from './resizable'

type SplitViewProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** Main content (start side). */
  children: React.ReactNode
  /** The right panel, typically a `SidePanel`. */
  panel: React.ReactNode
  /** Whether the panel is shown. Collapsed, the content takes the full width. */
  open?: boolean
  /** Panel sizes: numbers are pixels, strings are percentages (react-resizable-panels). */
  defaultPanelSize?: number | string
  minPanelSize?: number | string
  maxPanelSize?: number | string
  /** Accessible name of the resize handle. */
  handleLabel?: string
}

/**
 * Content with a resizable right panel (Claude's index / artifact panel),
 * built on shadcn `resizable`. `open` collapses the panel; drag or arrow keys
 * on the handle resize it.
 */
function SplitView({
  children,
  panel,
  open = true,
  defaultPanelSize = '40',
  minPanelSize = '20',
  maxPanelSize = '70',
  handleLabel = 'Redimensionar painel',
  className,
  ...props
}: SplitViewProps) {
  return (
    <div data-slot="split-view" className={cn('flex h-full min-h-0 w-full', className)} {...props}>
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel id="split-view-content" minSize="30" className="min-w-0">
          {children}
        </ResizablePanel>
        {open ? (
          <>
            <ResizableHandle aria-label={handleLabel} />
            <ResizablePanel
              id="split-view-panel"
              defaultSize={defaultPanelSize}
              minSize={minPanelSize}
              maxSize={maxPanelSize}
              className="min-w-0"
            >
              {panel}
            </ResizablePanel>
          </>
        ) : null}
      </ResizablePanelGroup>
    </div>
  )
}

type SidePanelProps = Omit<React.ComponentProps<'aside'>, 'title'> & {
  title?: React.ReactNode
  /** Header actions before the close button. */
  actions?: React.ReactNode
  /** Shows a close button that calls it. */
  onClose?: () => void
  closeLabel?: string
}

/** Chrome of a side panel: header (title, actions, close) over a scrolling body. */
function SidePanel({
  title,
  actions,
  onClose,
  closeLabel = 'Fechar painel',
  className,
  children,
  ...props
}: SidePanelProps) {
  return (
    <aside
      data-slot="side-panel"
      className={cn('bg-background flex h-full min-h-0 flex-col', className)}
      {...props}
    >
      {title || actions || onClose ? (
        <div
          data-slot="side-panel-header"
          className="flex h-12 shrink-0 items-center gap-2 border-b border-border-subtle px-3"
        >
          <div className="min-w-0 flex-1 truncate text-ui font-medium">{title}</div>
          {actions}
          {onClose ? (
            <Button variant="ghost" size="icon-sm" aria-label={closeLabel} onClick={onClose}>
              <XIcon aria-hidden />
            </Button>
          ) : null}
        </div>
      ) : null}
      <div data-slot="side-panel-body" className="min-h-0 flex-1 overflow-y-auto">
        {children}
      </div>
    </aside>
  )
}

export { SidePanel, SplitView, type SidePanelProps, type SplitViewProps }
