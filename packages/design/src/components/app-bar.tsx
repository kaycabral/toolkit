'use client'

import { Slot } from 'radix-ui'
import * as React from 'react'
import { createPortal } from 'react-dom'

import { useMobileState } from '../hooks/use-mobile'
import { cn } from '../lib/cn'
import { MOBILE_ACTION_PILL, MOBILE_PILL_BUTTON, MOBILE_ROUND_BUTTON } from '../lib/mobile-chrome'

// The page's own pieces of the phone chrome, as in the Claude iOS app: the
// actions on the right of the app bar (search, filters, sort…) share one pill and the screen's create
// action as a pill floating at the bottom right ("Novo projeto"). The shell
// stays generic; each route renders its own actions where it lives.

type AppBarSlot = {
  target: HTMLElement | null
  setTarget: (node: HTMLElement | null) => void
}

const AppBarSlotContext = React.createContext<AppBarSlot | null>(null)

/** Provided by `AppShell`: where `AppBarActions` portal to. */
export function AppBarSlotProvider({ children }: { children: React.ReactNode }) {
  const [target, setTarget] = React.useState<HTMLElement | null>(null)
  const value = React.useMemo(() => ({ target, setTarget }), [target])
  return <AppBarSlotContext.Provider value={value}>{children}</AppBarSlotContext.Provider>
}

/**
 * The app bar's end, registered by the phone header: one pill that holds every
 * `AppBarActions` of the page (Claude iOS: search + filter in one capsule);
 * hidden while empty.
 */
export function AppBarSlot({ className }: { className?: string }) {
  const slot = React.useContext(AppBarSlotContext)
  return (
    <div
      ref={slot?.setTarget}
      data-slot="app-bar-actions"
      className={cn(MOBILE_ACTION_PILL, className)}
    />
  )
}

/**
 * Page actions on the right of the phone app bar (Claude app's round filter
 * button). Render it anywhere inside `AppShell`; on `md+` (no app bar) it
 * renders nothing, so pages keep their own inline controls there.
 */
export function AppBarActions({ children }: { children: React.ReactNode }) {
  const slot = React.useContext(AppBarSlotContext)
  // Mounted only while the route is shown: a route React keeps hidden
  // (`<Activity>`) runs its effects' cleanup, so its actions leave the shared
  // pill instead of staying there as hidden nodes that keep it from `:empty`.
  const [shown, setShown] = React.useState(false)
  React.useLayoutEffect(() => {
    setShown(true)
    return () => setShown(false)
  }, [])
  if (!shown || !slot?.target) return null
  return createPortal(children, slot.target)
}

/**
 * Round icon button of the app bar; give it an `aria-label`. `indicator`
 * marks "something is on" (a filter applied): the button takes the
 * interactive blue, as the filter button does on larger screens.
 */
export function AppBarButton({
  className,
  asChild = false,
  indicator = false,
  children,
  ...props
}: React.ComponentProps<'button'> & { asChild?: boolean; indicator?: boolean }) {
  const Comp = asChild ? Slot.Root : 'button'
  return (
    <Comp
      data-slot="app-bar-button"
      data-indicator={indicator || undefined}
      type={asChild ? undefined : 'button'}
      className={cn(
        MOBILE_ROUND_BUTTON,
        MOBILE_PILL_BUTTON,
        'data-indicator:bg-interactive/10 data-indicator:text-interactive data-indicator:border-interactive/20 data-indicator:hover:bg-interactive/15 data-indicator:active:bg-interactive/15',
        className,
      )}
      {...props}
    >
      {children}
    </Comp>
  )
}

/**
 * The screen's create action as the Claude app's floating pill ("+ Novo
 * projeto"): bottom right, over the content, clear of the home indicator.
 * Phones only, on the shell's own `isMobile` signal: on larger screens it
 * renders nothing and the page header keeps its button (before hydration CSS
 * hides it on `md+`). `asChild` renders the app's link instead of a button.
 */
export function FloatingAction({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> & { asChild?: boolean }) {
  const mobile = useMobileState()
  const Comp = asChild ? Slot.Root : 'button'
  if (mobile === false) return null
  return (
    <Comp
      data-slot="floating-action"
      type={asChild ? undefined : 'button'}
      className={cn(
        'bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring/50 fixed right-4 bottom-[calc(env(safe-area-inset-bottom,0px)+1rem)] z-40 inline-flex h-11 items-center gap-2 rounded-full px-4 text-base font-medium shadow-lg outline-none focus-visible:ring-3 md:hidden [&_svg]:size-5 [&_svg]:shrink-0',
        className,
      )}
      {...props}
    />
  )
}
