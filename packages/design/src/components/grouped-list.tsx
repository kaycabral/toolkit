import { Check, ChevronRight } from 'lucide-react'
import type * as React from 'react'

import { cn } from '../lib/cn'

type GroupedListProps = Omit<React.ComponentProps<'section'>, 'title'> & {
  /** Small muted label above the card ("Conta", "App"). */
  title?: React.ReactNode
  /** Muted note under the card. */
  footer?: React.ReactNode
}

/**
 * iOS inset grouped list (Claude app settings): a rounded card of rows on the
 * sheet, with an optional section label above and a note below. Put
 * `GroupedListItem`s inside.
 */
function GroupedList({ title, footer, className, children, ...props }: GroupedListProps) {
  return (
    <section data-slot="grouped-list" className={cn('grid gap-2', className)} {...props}>
      {title ? (
        <h3 data-slot="grouped-list-title" className="text-muted-foreground px-4 text-sm">
          {title}
        </h3>
      ) : null}
      <ul className="bg-sheet-raised rounded-group overflow-hidden">{children}</ul>
      {footer ? (
        <p data-slot="grouped-list-footer" className="text-muted-foreground px-4 text-xs">
          {footer}
        </p>
      ) : null}
    </section>
  )
}

type GroupedListItemProps = Omit<React.ComponentProps<'button'>, 'value'> & {
  /** Leading icon (24px, muted). */
  icon?: React.ReactNode
  /** Second line under the label. */
  description?: React.ReactNode
  /** Muted value before the accessory ("Plano Team"). */
  value?: React.ReactNode
  /**
   * What closes the row: `chevron` (navigates), `check` (selected), or any
   * node (a `Switch`). Rows without `onClick` are static, which is
   * what a switch row needs (the switch is the control).
   */
  accessory?: 'chevron' | 'check' | Exclude<React.ReactNode, string>
  /** Red label, for "Sair"/"Excluir" rows. */
  destructive?: boolean
  /**
   * Renders the row as the app's own link (keeps link semantics), e.g.
   * `render={(row) => <Link href="/conta" {...row} />}`. Gets the row's
   * `className` and `children`.
   */
  render?: (row: { className: string; children: React.ReactNode }) => React.ReactNode
}

function Accessory({ accessory }: { accessory: GroupedListItemProps['accessory'] }) {
  if (accessory === 'chevron')
    return <ChevronRight aria-hidden className="text-muted-foreground size-5 shrink-0" />
  if (accessory === 'check') return <Check aria-hidden className="text-info size-5 shrink-0" />
  return accessory
}

const ROW = 'flex w-full items-center gap-4 pl-4 text-left text-base'

/**
 * One 52pt row of a `GroupedList`: icon, label (and description), value and
 * accessory, with the hairline inset past the icon like iOS.
 */
function GroupedListItem({
  icon,
  description,
  value,
  accessory,
  destructive = false,
  className,
  children,
  onClick,
  render,
  ...props
}: GroupedListItemProps) {
  const interactive = onClick !== undefined || render !== undefined
  const body = (
    <>
      {icon ? (
        <span className="text-muted-foreground flex shrink-0 [&_svg]:size-6">{icon}</span>
      ) : null}
      <span className="border-border flex min-h-13 min-w-0 flex-1 items-center gap-2 border-b py-2.5 pr-4 group-last/grouped:border-b-0">
        <span className="grid min-w-0 flex-1">
          <span className="truncate">{children}</span>
          {description ? (
            <span className="text-muted-foreground truncate text-sm">{description}</span>
          ) : null}
        </span>
        {value ? <span className="text-muted-foreground shrink-0">{value}</span> : null}
        <Accessory accessory={accessory} />
      </span>
    </>
  )
  const classes = cn(
    ROW,
    destructive && 'text-destructive',
    interactive &&
      'active:bg-muted hover:bg-muted/50 focus-visible:bg-muted cursor-pointer outline-none',
    className,
  )
  let row: React.ReactNode = <div className={classes}>{body}</div>
  if (render) row = render({ className: classes, children: body })
  else if (interactive) {
    row = (
      <button type="button" className={classes} onClick={onClick} {...props}>
        {body}
      </button>
    )
  }
  return (
    <li data-slot="grouped-list-item" className="group/grouped">
      {row}
    </li>
  )
}

export { GroupedList, GroupedListItem, type GroupedListItemProps, type GroupedListProps }
