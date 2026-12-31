import type * as React from 'react'

import { cn } from '../lib/cn'

function Table({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'table'> & {
  /**
   * `settings`: a table inside a settings group, as in the Claude app's
   * "where you signed in" list — small muted header, 44px rows, edges aligned
   * with the group (no side padding on the first/last column), no hover fill.
   */
  variant?: 'default' | 'settings'
}) {
  return (
    // Sideways only: with `overflow-x` alone the browser makes it scroll both ways,
    // and a finger going down the page over it stops there.
    <div data-slot="table-container" className="relative w-full overflow-x-auto overflow-y-hidden">
      <table
        data-slot="table"
        data-variant={variant}
        className={cn('w-full caption-bottom text-sm', className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
  return <thead data-slot="table-header" className={cn('[&_tr]:border-b', className)} {...props} />
}

function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
  return (
    <tbody
      data-slot="table-body"
      className={cn('[&_tr:last-child]:border-0', className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<'tfoot'>) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn('bg-muted/50 border-t font-medium [&>tr]:last:border-b-0', className)}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<'tr'>) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        'hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors in-data-[variant=settings]:hover:bg-transparent',
        className,
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<'th'>) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        'text-muted-foreground h-10 px-2 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]',
        'in-data-[variant=settings]:h-8 in-data-[variant=settings]:px-3 in-data-[variant=settings]:text-xs in-data-[variant=settings]:font-normal in-data-[variant=settings]:first:pl-0 in-data-[variant=settings]:last:pr-0',
        className,
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<'td'>) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        'p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]',
        'in-data-[variant=settings]:h-11 in-data-[variant=settings]:px-3 in-data-[variant=settings]:py-0 in-data-[variant=settings]:[&>*+*]:ml-1.5 in-data-[variant=settings]:first:pl-0 in-data-[variant=settings]:last:pr-0',
        className,
      )}
      {...props}
    />
  )
}

function TableCaption({ className, ...props }: React.ComponentProps<'caption'>) {
  return (
    <caption
      data-slot="table-caption"
      className={cn('text-muted-foreground mt-4 text-sm', className)}
      {...props}
    />
  )
}

export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow }
