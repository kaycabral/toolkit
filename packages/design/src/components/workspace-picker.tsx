import type * as React from 'react'

import { cn } from '../lib/cn'

/*
 * The first-run workspace choice, as the Claude iOS app draws "Escolha uma
 * organização": the brand on top, a large title low on the screen and one
 * card listing the workspaces (icon, kind over the name), with an optional
 * link at the bottom. Full screen, clear of the safe areas. Each app wires
 * what a choice does.
 */

export type WorkspacePickerItem = {
  id: string
  name: string
  /** Small line over the name ("Team", "Free", "Pessoal"). */
  kind?: string
  icon?: React.ComponentType<{ className?: string }>
}

export type WorkspacePickerProps = {
  /** Logo / product name on top. */
  brand?: React.ReactNode
  title: React.ReactNode
  items: readonly WorkspacePickerItem[]
  onSelect: (id: string) => void
  /** Under everything, e.g. a "Usar outro e-mail" link. */
  footer?: React.ReactNode
  className?: string
}

export function WorkspacePicker({
  brand,
  title,
  items,
  onSelect,
  footer,
  className,
}: WorkspacePickerProps) {
  return (
    <div
      data-slot="workspace-picker"
      className={cn(
        'bg-background pt-safe pb-safe px-safe flex min-h-dvh flex-col items-center',
        className,
      )}
    >
      <div className="flex h-20 items-center justify-center text-2xl font-semibold">{brand}</div>
      <div className="flex w-full max-w-md flex-1 flex-col justify-center gap-8 px-4">
        <h1 className="text-center text-3xl font-semibold tracking-tight">{title}</h1>
        <ul className="bg-card overflow-hidden rounded-3xl border">
          {items.map(({ id, name, kind, icon: Icon }) => (
            <li key={id} className="border-b last:border-b-0">
              <button
                type="button"
                onClick={() => onSelect(id)}
                className="active:bg-muted hover:bg-muted/60 flex min-h-18 w-full cursor-pointer items-center gap-4 px-6 py-3 text-left"
              >
                {Icon ? (
                  <Icon aria-hidden className="text-muted-foreground size-7 shrink-0" />
                ) : null}
                <span className="grid min-w-0">
                  {kind ? <span className="text-muted-foreground text-sm">{kind}</span> : null}
                  <span className="truncate text-lg">{name}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {footer ? <div className="flex min-h-24 items-center justify-center">{footer}</div> : null}
    </div>
  )
}
