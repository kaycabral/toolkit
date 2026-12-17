import type * as React from 'react'

import { cn } from '../lib/cn'
import { FloatingAction } from './app-bar'
import { Button } from './button'
import { PageToolbar } from './page-toolbar'
import { Skeleton } from './skeleton'

/**
 * The page's create action, drawn by the header as the Claude app does: a
 * label-only button at the end of the toolbar row (right of the filter, same
 * height) on larger screens and the floating pill (with its icon) on phones. `onSelect` for a callback (open a dialog); `render` wraps the
 * content in the app's link (`(children) => <Link href="…">{children}</Link>`).
 */
export type PageHeaderAction = {
  label: string
  icon?: React.ComponentType<{ className?: string }>
  onSelect?: () => void
  render?: (children: React.ReactNode) => React.ReactElement
  /** Keyboard shortcut announced on the desktop button (e.g. "N"). */
  shortcut?: string
  /** Not available yet (e.g. nothing to schedule): shown disabled, with the reason as its hint. */
  disabled?: boolean
  disabledReason?: string
}

function ActionContent({ action, icon }: { action: PageHeaderAction; icon: boolean }) {
  const Icon = icon ? action.icon : undefined
  return (
    <>
      {Icon ? <Icon aria-hidden /> : null}
      {action.label}
    </>
  )
}

type PageHeaderProps = Omit<React.ComponentProps<'div'>, 'title'> & {
  /** Page title, rendered as the page's `<h1>`. */
  title: React.ReactNode
  /** Optional trailing actions (buttons, menus), at the end of the toolbar row, before the create action. */
  actions?: React.ReactNode
  /** The create action: label-only button at the end of the toolbar row on md+, `FloatingAction` on phones. */
  primaryAction?: PageHeaderAction
  /** Title size: `default` (compact app title) or `display` (Claude's large page title). */
  titleSize?: 'default' | 'display'
  /** Pill tabs on a second row, under the title (`PageToolbar` start side). */
  tabs?: React.ReactNode
  /** Toolbar on the second row's end side (search, filter, sort, view toggle, pill button). */
  toolbar?: React.ReactNode
}

/**
 * Title row of an app page: `<h1>` alone (no subtitle, as Claude) on the start side,
 * optional actions on the end side (wrapping below on narrow screens).
 * Outer spacing is the caller's job — pass it via `className`.
 */
function PageHeader({
  title,
  actions,
  primaryAction,
  titleSize = 'default',
  tabs,
  toolbar,
  className,
  ...props
}: PageHeaderProps) {
  // A disabled action is a plain (disabled) button, never the app's link.
  const linked = primaryAction?.render !== undefined && primaryAction.disabled !== true
  const hint = primaryAction?.disabled ? primaryAction.disabledReason : undefined
  const wrap = (content: React.ReactNode) =>
    linked && primaryAction?.render ? primaryAction.render(content) : content
  const end =
    toolbar || actions || primaryAction ? (
      <>
        {toolbar}
        {actions}
        {primaryAction ? (
          // Same height as the toolbar's icon buttons (filter, sort): one row, as Claude.
          <Button
            className="max-md:hidden"
            asChild={linked}
            aria-keyshortcuts={primaryAction.shortcut}
            disabled={primaryAction.disabled}
            title={hint}
            onClick={primaryAction.onSelect}
          >
            {wrap(<ActionContent action={primaryAction} icon={false} />)}
          </Button>
        ) : null}
      </>
    ) : null
  return (
    <>
      <div
        data-slot="page-header"
        className={cn(
          'flex flex-wrap items-center justify-between gap-2',
          // Phones: the app bar already shows the title (Claude app) and the
          // create action is the floating pill, so the row draws no box of its
          // own (`contents`): only what is actually visible there takes part in
          // `Main`'s layout. Hidden pieces (the title, the desktop button, a
          // filter trigger that moved to the app bar) add no gap, so `Main`
          // alone owns the space under the app bar.
          'max-md:contents',
          className,
        )}
        {...props}
      >
        <div className="min-w-0 flex-1 max-md:sr-only">
          <h1
            className={cn(
              'font-semibold tracking-tight',
              titleSize === 'display' ? 'font-display text-display' : 'text-xl md:text-2xl',
            )}
          >
            {title}
          </h1>
        </div>
        {tabs || end ? (
          <PageToolbar
            data-slot="page-header-actions"
            start={tabs}
            className={cn(
              // Claude's Projetos: the action shares the tabs/search row under
              // the title. With no such row (only actions and/or the create
              // action), it sits at the end of the title row instead of alone
              // on a row of its own under it.
              // `md:` only: on phones the header is `contents`, so this row sits in
              // a column, where a full basis is a full HEIGHT — it would center
              // the tabs in the empty space above an empty state.
              tabs || toolbar ? 'md:basis-full md:mt-4' : 'shrink-0',
              // Phones: only the create action would be left here, and it floats instead.
              !tabs && !toolbar && !actions && 'max-md:hidden',
              // Phones without tabs: the row draws no box either, so a toolbar
              // whose pieces all moved to the app bar (a lone filter) leaves no
              // empty row and gap under it; a search becomes a full-width row.
              !tabs &&
                'max-md:contents max-md:*:data-[slot=page-toolbar-end]:contents max-md:*:data-[slot=page-toolbar-start]:hidden',
            )}
          >
            {end}
          </PageToolbar>
        ) : null}
      </div>
      {primaryAction ? (
        <FloatingAction
          asChild={linked}
          disabled={primaryAction.disabled}
          title={hint}
          className="disabled:opacity-50"
          onClick={primaryAction.onSelect}
        >
          {wrap(<ActionContent action={primaryAction} icon />)}
        </FloatingAction>
      ) : null}
    </>
  )
}

type PageHeaderSkeletonProps = Omit<React.ComponentProps<'div'>, 'title'> & {
  /** Width class of the title bar (when `title` is not known). */
  titleWidth?: string
  /** The real title, when the route already knows it: drawn instead of a bar, so it does not flash. */
  title?: React.ReactNode
  /** Same as `PageHeader`'s. */
  titleSize?: 'default' | 'display'
  /** Reserves the create action's button (desktop) so the header does not jump on load. */
  action?: boolean
  /** Width class of the action placeholder. */
  actionWidth?: string
}

/** Loading placeholder whose dimensions mirror `PageHeader` (title and create action). */
function PageHeaderSkeleton({
  titleWidth = 'w-40',
  title,
  titleSize = 'default',
  action = false,
  actionWidth = 'w-28',
  className,
  ...props
}: PageHeaderSkeletonProps) {
  const titleClass = titleSize === 'display' ? 'font-display text-display' : 'text-xl md:text-2xl'
  return (
    <div
      data-slot="page-header-skeleton"
      aria-busy="true"
      className={cn('flex items-center justify-between gap-2 max-md:hidden', className)}
      {...props}
    >
      {title ? (
        <h1 className={cn('min-w-0 flex-1 font-semibold tracking-tight', titleClass)}>{title}</h1>
      ) : (
        <Skeleton className={cn(titleSize === 'display' ? 'h-9' : 'h-6 md:h-7', titleWidth)} />
      )}
      {action ? (
        <Skeleton data-part="action" className={cn('h-8 rounded-lg', actionWidth)} />
      ) : null}
    </div>
  )
}

export { PageHeader, PageHeaderSkeleton, type PageHeaderProps, type PageHeaderSkeletonProps }
