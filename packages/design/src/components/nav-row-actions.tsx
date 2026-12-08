'use client'

import { Plus } from 'lucide-react'
import * as React from 'react'

import type { NavRowActions } from '../lib/nav'
import { Button } from './button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip'

const REVEAL =
  'absolute top-1 right-1 size-6 opacity-0 transition-opacity group-data-[collapsible=icon]:hidden group-hover/menu-item:opacity-100 group-has-[:focus-visible]/menu-item:opacity-100 focus-visible:opacity-100 data-[open=true]:opacity-100 hover:bg-nav-row-hover aria-expanded:bg-nav-row-hover [@media(hover:none)]:hidden [&_svg]:size-4'

const ROW_TOOLTIP = 'rounded-md px-2 py-[3px] text-[13px] dark:bg-[#303030] dark:text-foreground'

/**
 * The "+" at the end of a sidebar row (Claude), a sibling of the row link so it
 * stays out of the link's name: visible on row hover, focus or while its menu
 * is open; one action runs on click, several open a menu. Named by
 * `actions.label`; the tooltip shows the single action's label.
 */
export function NavRowActionsButton({ actions }: { actions: NavRowActions }) {
  const [open, setOpen] = React.useState(false)
  const [single] = actions.items
  if (!single) return null
  const many = actions.items.length > 1
  const hint = many ? actions.label : single.label

  const button = (
    <Button
      variant="ghost"
      size="icon"
      aria-label={actions.label}
      data-open={open}
      data-slot="nav-row-action"
      data-sidebar="menu-action"
      className={REVEAL}
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        if (!many) single.onSelect()
      }}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <Plus aria-hidden />
    </Button>
  )

  const withTooltip = (trigger: React.ReactNode) => (
    <Tooltip open={open ? false : undefined}>
      <TooltipTrigger asChild>{trigger}</TooltipTrigger>
      <TooltipContent side="top" sideOffset={4} arrow={false} className={ROW_TOOLTIP}>
        {hint}
      </TooltipContent>
    </Tooltip>
  )

  if (!many) return withTooltip(button)

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      {withTooltip(<DropdownMenuTrigger asChild>{button}</DropdownMenuTrigger>)}
      <DropdownMenuContent
        side="right"
        align="start"
        className="min-w-44"
        onClick={(event) => event.stopPropagation()}
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        {actions.items.map((action) => (
          <React.Fragment key={action.label}>
            {action.separatorBefore ? <DropdownMenuSeparator /> : null}
            <DropdownMenuItem onSelect={action.onSelect}>
              {action.icon ? <action.icon aria-hidden /> : null}
              {action.label}
            </DropdownMenuItem>
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
