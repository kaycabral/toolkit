'use client'

import { Search, X } from 'lucide-react'
import * as React from 'react'
import { createPortal } from 'react-dom'

import { useMobileState } from '../hooks/use-mobile'
import { cn } from '../lib/cn'
import { MOBILE_APP_BAR_ROW, MOBILE_BAR, MOBILE_ROUND_BUTTON } from '../lib/mobile-chrome'
import { AppBarActions, AppBarButton } from './app-bar'
import { Button } from './button'

type SearchInputProps = Omit<React.ComponentProps<'input'>, 'type'> & {
  /** Classes of the wrapper (width, margins); `className` goes to the input. */
  containerClassName?: string
  /** Shows the clear "X" while there is text; fired when it is pressed. */
  onClear?: () => void
  /** Keeps the "X" while the field is empty too: it also closes something. */
  clearAlways?: boolean
  /** Accessible name of the clear button. */
  clearLabel?: string
}

/**
 * The one search field of the DS: magnifier, soft fill, optional clear "X".
 * A pill 44pt tall on phones (Claude iOS "Pesquisar") and a toolbar-height
 * box on `md+` (Claude web). Give it an `aria-label` (or a visible `Label`).
 * The browser never suggests past searches (`autoComplete="off"`, overridable).
 */
function SearchInput({
  className,
  containerClassName,
  onClear,
  clearAlways = false,
  clearLabel = 'Limpar busca',
  ...props
}: SearchInputProps) {
  const filled = props.value !== undefined && props.value !== ''
  return (
    <div
      data-slot="search-input"
      className={cn(
        'bg-muted text-muted-foreground focus-within:ring-interactive/50 flex h-11 w-full items-center gap-2 rounded-full px-4 focus-within:ring-2 md:h-8 md:rounded-md md:px-2.5',
        containerClassName,
      )}
    >
      <Search aria-hidden className="size-5 shrink-0 md:size-4" />
      <input
        type="search"
        autoComplete="off"
        className={cn(
          'text-foreground placeholder:text-muted-foreground h-full min-w-0 flex-1 bg-transparent text-base outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none',
          className,
        )}
        {...props}
      />
      {onClear && (filled || clearAlways) ? (
        <button
          type="button"
          aria-label={clearLabel}
          onClick={onClear}
          className="hover:text-foreground flex shrink-0 items-center rounded-sm outline-none focus-visible:ring-2"
        >
          <X aria-hidden className="size-5 md:size-4" />
        </button>
      ) : null}
    </div>
  )
}

type ToolbarSearchProps = {
  /** The applied query (e.g. a URL param); the draft re-syncs when it changes from outside. */
  value: string
  /** Fired with the trimmed text a moment after typing stops, or at once on Enter. */
  onSearch: (value: string) => void
  placeholder?: string
  /** Accessible name of the box and of the desktop icon (defaults to the placeholder, then "Buscar"). */
  label?: string
  clearLabel?: string
  /** Typing pause before searching, in ms. */
  delay?: number
  className?: string
  /**
   * The search is a mode of the screen, which the app opens and closes: the
   * field is always there, with no magnifier to open it, and its "X" (or Esc)
   * only calls this. On phones it takes the app bar's place, at the top.
   */
  onClose?: () => void
  /** With `onClose`: the cursor starts in the field (the user has just asked to search). */
  focusOnOpen?: boolean
}

/**
 * How far the on-screen keyboard covers the layout viewport's bottom, so a
 * bar fixed to the bottom rides above it (iOS Safari keeps the layout
 * viewport under the keyboard).
 */
function useKeyboardInset(active: boolean): number {
  const [inset, setInset] = React.useState(0)
  React.useEffect(() => {
    const viewport = window.visualViewport
    if (!active || !viewport) return
    const update = () =>
      setInset(Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop))
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
      setInset(0)
    }
  }, [active])
  return inset
}

/**
 * The phone search bar (Claude iOS "Pesquisar"): the pill field pinned to the
 * bottom, above the keyboard, with a round "X" that clears and closes it. When
 * searching is a mode of the screen (`atTop`), it covers the app bar instead.
 */
function PhoneSearchBar({
  name,
  clearLabel = 'Limpar busca',
  onClose,
  onSubmit,
  atTop,
  children,
}: {
  name: string
  clearLabel?: string
  onClose: () => void
  onSubmit: (event: React.FormEvent) => void
  atTop: boolean
  children: React.ReactNode
}) {
  const inset = useKeyboardInset(!atTop)
  return createPortal(
    <form
      role="search"
      aria-label={name}
      data-slot="toolbar-search"
      data-phone=""
      onSubmit={onSubmit}
      style={atTop ? undefined : { bottom: inset }}
      className={cn(
        'fixed inset-x-0 md:hidden',
        // Opaque at the top: the app bar's title and buttons are under it.
        atTop ? 'bg-background pt-safe top-0 z-40' : [MOBILE_BAR, 'z-50 pt-2 pb-(--safe-bottom)'],
      )}
    >
      <div className={cn('flex items-center gap-2 px-4', atTop && MOBILE_APP_BAR_ROW)}>
        <div className="min-w-0 flex-1">{children}</div>
        <button
          type="button"
          aria-label={`Fechar ${name.toLowerCase()}`}
          title={clearLabel}
          className={MOBILE_ROUND_BUTTON}
          onClick={onClose}
        >
          <X aria-hidden />
        </button>
      </div>
    </form>,
    document.body,
  )
}

/**
 * A list's search, as Claude: on `md+` an icon button that opens the field
 * with the cursor in it; a click outside closes it while empty; the "X" (or
 * Esc) clears and closes. Phones (Claude iOS): a magnifier in the app bar's
 * action pill opens the field at the bottom of the screen, above the keyboard;
 * its round "X" clears and closes it. The query applies a moment after typing
 * stops, or on Enter.
 */
function ToolbarSearch({
  value,
  onSearch,
  placeholder,
  label,
  clearLabel,
  delay = 300,
  className,
  onClose,
  focusOnOpen = false,
}: ToolbarSearchProps) {
  const name = label ?? placeholder ?? 'Buscar'
  const [draft, setDraft] = React.useState(value)
  const [opened, setOpen] = React.useState(value !== '')
  const open = opened || onClose !== undefined
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const input = React.useRef<HTMLInputElement>(null)
  const applied = React.useRef(value)

  React.useEffect(() => {
    applied.current = value
    // The parent echoing back the trimmed draft must not eat a space typed since.
    setDraft((current) => (current.trim() === value ? current : value))
    // Cleared from outside (e.g. an empty state's "clear filters"): close too.
    if (value !== '') setOpen(true)
    else if (document.activeElement !== input.current) setOpen(false)
  }, [value])
  React.useEffect(() => () => clearTimeout(timer.current), [])
  const mobile = useMobileState()
  // In the same tap that opened it: iOS only brings the keyboard up then.
  React.useLayoutEffect(() => {
    if (focusOnOpen) input.current?.focus()
  }, [focusOnOpen, mobile])

  const apply = (next: string) => {
    clearTimeout(timer.current)
    const trimmed = next.trim()
    if (trimmed === applied.current) return
    applied.current = trimmed
    onSearch(trimmed)
  }
  const clear = () => {
    if (onClose) {
      clearTimeout(timer.current)
      onClose()
      return
    }
    setDraft('')
    apply('')
    setOpen(false)
  }

  const field = (
    <SearchInput
      ref={input}
      value={draft}
      placeholder={placeholder}
      aria-label={name}
      clearLabel={clearLabel}
      clearAlways={onClose !== undefined}
      containerClassName={cn('md:w-72', !open && 'md:hidden')}
      onClear={mobile === true ? undefined : clear}
      onKeyDown={(event) => {
        if (event.key === 'Escape') clear()
      }}
      onChange={(event) => {
        const next = event.target.value
        setDraft(next)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => apply(next), delay)
      }}
    />
  )
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    apply(draft)
    input.current?.blur()
  }

  if (mobile === true) {
    return (
      <>
        {onClose ? null : (
          <AppBarActions>
            <AppBarButton
              aria-label={name}
              indicator={value !== ''}
              // First in the app bar's pill, whatever mounts before it (Claude iOS).
              className="-order-1"
              onClick={() => {
                setOpen(true)
                requestAnimationFrame(() => input.current?.focus())
              }}
            >
              <Search />
            </AppBarButton>
          </AppBarActions>
        )}
        {open ? (
          <PhoneSearchBar
            name={name}
            clearLabel={clearLabel}
            onClose={clear}
            onSubmit={submit}
            atTop={onClose !== undefined}
          >
            {field}
          </PhoneSearchBar>
        ) : null}
      </>
    )
  }

  return (
    <form
      role="search"
      aria-label={name}
      data-slot="toolbar-search"
      data-open={open || undefined}
      // Phones get the app bar's magnifier once hydrated; before that, nothing.
      className={cn('max-md:hidden', className)}
      onSubmit={submit}
      onBlur={(event) => {
        if (draft === '' && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={name}
        className={cn('max-md:hidden', open && 'hidden')}
        onClick={() => {
          setOpen(true)
          // Open with the cursor in the box, as Claude.
          requestAnimationFrame(() => input.current?.focus())
        }}
      >
        <Search />
      </Button>
      {field}
    </form>
  )
}

export { SearchInput, ToolbarSearch, type SearchInputProps, type ToolbarSearchProps }
