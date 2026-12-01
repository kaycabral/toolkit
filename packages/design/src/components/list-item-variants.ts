import { cva } from 'class-variance-authority'

/** A list row's look; `interactive` adds hover/focus for whole-row links and buttons. */
export const listItemVariants = cva(
  // Phones: a long press never selects the row's text.
  'flex min-h-16 items-center gap-3 px-4 py-3 text-sm max-md:gap-4 max-md:px-0 max-md:select-none',
  {
    variants: {
      // `interactive` rows respond to hover/focus (a whole-row link/button).
      interactive: {
        true: 'hover:bg-accent/40 focus-visible:ring-ring/50 cursor-pointer transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset',
        false: '',
      },
    },
    defaultVariants: {
      interactive: false,
    },
  },
)
