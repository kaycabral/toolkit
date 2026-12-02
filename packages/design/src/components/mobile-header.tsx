import type * as React from 'react'

import { cn } from '../lib/cn'
import { MOBILE_BAR_ROW } from '../lib/mobile-chrome'

type MobileHeaderProps = Omit<React.ComponentProps<'header'>, 'title'> & {
  /** Centered title, in the system sans (never serif). */
  title?: React.ReactNode
  /** Leading control: usually an `AppBarButton` (close, back). */
  start?: React.ReactNode
  /** Trailing controls: `AppBarButton`s (info, more). */
  end?: React.ReactNode
}

/**
 * The Claude iOS app's screen header: 44pt round buttons at each end and the
 * title centered on the screen (not between the buttons), so it stays put
 * whether one side has a button or not.
 */
function MobileHeader({ title, start, end, className, children, ...props }: MobileHeaderProps) {
  return (
    <header
      data-slot="mobile-header"
      className={cn(
        MOBILE_BAR_ROW,
        'grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2 px-4',
        className,
      )}
      {...props}
    >
      <div data-slot="mobile-header-start" className="flex items-center gap-2 justify-self-start">
        {start}
      </div>
      {title ? (
        <h2
          data-slot="mobile-header-title"
          className="max-w-[60vw] truncate text-center font-sans text-[1.0625rem] font-semibold"
        >
          {title}
        </h2>
      ) : (
        <span />
      )}
      <div data-slot="mobile-header-end" className="flex items-center gap-2 justify-self-end">
        {end}
      </div>
      {children}
    </header>
  )
}

export { MobileHeader, type MobileHeaderProps }
