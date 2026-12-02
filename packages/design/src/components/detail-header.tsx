'use client'

import { ChevronDownIcon } from 'lucide-react'
import * as React from 'react'

import { cn } from '../lib/cn'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from './breadcrumb'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from './dropdown-menu'

/** A parent level in the trail. `render` wraps the label in the app's link. */
type DetailHeaderParent = {
  label: React.ReactNode
  href?: string
  render?: (children: React.ReactNode) => React.ReactElement
}

type DetailHeaderProps = Omit<React.ComponentProps<'header'>, 'title'> & {
  /** Current item's name (the last crumb). */
  title: React.ReactNode
  /** Parent levels before the title (Projetos / …). */
  parents?: DetailHeaderParent[]
  /** Menu items (`DropdownMenuItem`s) opened by the ▾ next to the title. */
  menu?: React.ReactNode
  /** Accessible name of the title menu trigger when the title is not plain text. */
  menuLabel?: string
  /** End side: actions (search, pin, Compartilhar). */
  actions?: React.ReactNode
}

function ParentCrumb({ parent }: { parent: DetailHeaderParent }) {
  if (parent.render) return <BreadcrumbLink asChild>{parent.render(parent.label)}</BreadcrumbLink>
  if (parent.href) return <BreadcrumbLink href={parent.href}>{parent.label}</BreadcrumbLink>
  return <span>{parent.label}</span>
}

/**
 * Top bar of a detail page (a project, an artifact, a chat), as in Claude:
 * the trail (`Projetos / Teste 2 ▾`) on the start side — the title opens a
 * menu (rename, pin, delete) when `menu` is set — and actions on the end side.
 */
function DetailHeader({
  title,
  parents = [],
  menu,
  menuLabel,
  actions,
  className,
  ...props
}: DetailHeaderProps) {
  return (
    <header
      data-slot="detail-header"
      className={cn('flex h-12 items-center justify-between gap-2 px-3', className)}
      {...props}
    >
      <Breadcrumb className="min-w-0">
        <BreadcrumbList className="flex-nowrap text-ui">
          {parents.map((parent, index) => (
            <React.Fragment key={index}>
              <BreadcrumbItem className="max-w-40 truncate">
                <ParentCrumb parent={parent} />
              </BreadcrumbItem>
              <BreadcrumbSeparator>/</BreadcrumbSeparator>
            </React.Fragment>
          ))}
          <BreadcrumbItem className="min-w-0">
            {menu ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={menuLabel}
                  className="text-foreground hover:bg-muted focus-visible:ring-ring/50 aria-expanded:bg-muted inline-flex min-w-0 items-center gap-1 rounded-md px-1.5 py-1 outline-none focus-visible:ring-[3px]"
                >
                  <span className="truncate">{title}</span>
                  <ChevronDownIcon
                    aria-hidden
                    className="text-muted-foreground size-3.5 shrink-0"
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">{menu}</DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <BreadcrumbPage className="truncate">{title}</BreadcrumbPage>
            )}
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      {actions ? (
        <div data-slot="detail-header-actions" className="flex shrink-0 items-center gap-1">
          {actions}
        </div>
      ) : null}
    </header>
  )
}

export { DetailHeader, type DetailHeaderParent, type DetailHeaderProps }
