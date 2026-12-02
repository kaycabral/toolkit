import { Search } from 'lucide-react'
import type * as React from 'react'

import { cn } from '../lib/cn'

type SearchInputProps = Omit<React.ComponentProps<'input'>, 'type'> & {
  /** Classes of the pill wrapper (width, margins); `className` goes to the input. */
  containerClassName?: string
}

/**
 * Pill search field (Claude iOS "Pesquisar"): magnifier, soft fill, 44pt
 * tall on phones and 36px on `md+`. A `type="search"` input, so the
 * platform's clear button and the search keyboard come for free. Give it an
 * `aria-label` (or a visible `Label`).
 */
function SearchInput({ className, containerClassName, ...props }: SearchInputProps) {
  return (
    <div
      data-slot="search-input"
      className={cn(
        'bg-muted text-muted-foreground focus-within:ring-ring/50 flex h-11 w-full items-center gap-2 rounded-full px-4 focus-within:ring-3 md:h-9 md:px-3',
        containerClassName,
      )}
    >
      <Search aria-hidden className="size-5 shrink-0 md:size-4" />
      <input
        type="search"
        className={cn(
          'text-foreground placeholder:text-muted-foreground h-full min-w-0 flex-1 bg-transparent text-base outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm [&::-webkit-search-decoration]:appearance-none',
          className,
        )}
        {...props}
      />
    </div>
  )
}

export { SearchInput, type SearchInputProps }
