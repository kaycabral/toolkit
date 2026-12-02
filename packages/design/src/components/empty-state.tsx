import type * as React from 'react'

import { cn } from '../lib/cn'
import { Button } from './button'

type EmptyStateAction = {
  label: string
} & ({ href: string; onClick?: never } | { onClick: () => void; href?: never })

/** A suggested starting point (template) listed under the empty state. */
type EmptyStateSuggestion = {
  title: string
  description?: React.ReactNode
  icon?: React.ReactNode
  /** Small trailing line (schedule, category), muted. */
  meta?: React.ReactNode
  /** Makes the suggestion a button. */
  onSelect?: () => void
}

type EmptyStateProps = React.ComponentProps<'div'> & {
  /** Short, value-oriented headline — e.g. "Nenhuma unidade cadastrada". */
  title: string
  /** Optional supporting copy that frames the value of creating the first item. */
  description?: string
  /** Optional leading icon (typically a `lucide-react` glyph). */
  icon?: React.ReactNode
  /**
   * Primary call-to-action. Either a link (`href`) or a click handler
   * (`onClick`) — never both. Rendered as a `Button`; when `href` is set the
   * caller can wrap with their router's `<Link asChild>` via `actionAsChild`.
   */
  action?: EmptyStateAction
  /**
   * When the action uses `href`, render the Button `asChild` so the consumer
   * can pass a framework `<Link>` as the single child instead of the label.
   * Defaults to false (plain anchor via `<a href>`).
   */
  actionSlot?: React.ReactNode
  /** Larger artwork above the title (wins over `icon`), as Claude's empty pages. */
  illustration?: React.ReactNode
  /** `plain` (no box, default, as Claude's empty pages) or `card` (bordered box inside a section). */
  variant?: 'card' | 'plain'
  /** Templates / suggestions listed under a rule, in two columns on md+. */
  suggestions?: EmptyStateSuggestion[]
  /** Accessible name of the suggestion list. */
  suggestionsLabel?: string
}

function SuggestionBody({ suggestion }: { suggestion: EmptyStateSuggestion }) {
  return (
    <>
      {suggestion.icon ? (
        <span className="border-border text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-md border [&_svg]:size-4">
          {suggestion.icon}
        </span>
      ) : null}
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-foreground text-ui font-medium">{suggestion.title}</span>
        {suggestion.description ? (
          <span className="text-muted-foreground text-sm">{suggestion.description}</span>
        ) : null}
        {suggestion.meta ? (
          <span className="text-muted-foreground mt-1 inline-flex items-center gap-1 text-xs [&_svg]:size-3.5">
            {suggestion.meta}
          </span>
        ) : null}
      </span>
    </>
  )
}

function Suggestions({ items, label }: { items: EmptyStateSuggestion[]; label?: string }) {
  const row = 'flex w-full items-start gap-3 rounded-lg p-2 text-start'
  return (
    <ul
      data-slot="empty-state-suggestions"
      aria-label={label}
      className="border-border mt-10 grid w-full gap-x-6 gap-y-1 border-t border-dashed pt-8 md:grid-cols-2"
    >
      {items.map((item) => (
        <li key={item.title}>
          {item.onSelect ? (
            <button
              type="button"
              onClick={item.onSelect}
              className={cn(
                row,
                'hover:bg-muted focus-visible:ring-ring/50 transition-colors duration-150 ease-standard outline-none focus-visible:ring-[3px]',
              )}
            >
              <SuggestionBody suggestion={item} />
            </button>
          ) : (
            <div className={row}>
              <SuggestionBody suggestion={item} />
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}

/**
 * Actionable empty state for list/CRUD surfaces: a value-oriented headline,
 * optional supporting copy + icon, and a primary CTA that opens the real
 * creation flow. Shared so every area renders the same affordance instead of a
 * bare "Nenhum X cadastrado" line.
 */
function renderAction(
  action: EmptyStateAction | undefined,
  actionSlot: React.ReactNode | undefined,
): React.ReactNode {
  if (actionSlot) {
    return (
      <Button asChild variant="secondary" size="sm" className="mt-4">
        {actionSlot}
      </Button>
    )
  }
  if (!action) return null
  if (action.href) {
    return (
      <Button asChild variant="secondary" size="sm" className="mt-4">
        <a href={action.href}>{action.label}</a>
      </Button>
    )
  }
  return (
    <Button type="button" variant="secondary" size="sm" onClick={action.onClick} className="mt-4">
      {action.label}
    </Button>
  )
}

function EmptyState({
  title,
  description,
  icon,
  action,
  actionSlot,
  illustration,
  variant = 'plain',
  suggestions,
  suggestionsLabel,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        // `w-full` so it always fills its container (max width available) and
        // never shrinks to content width inside a flex `items-center` parent —
        // every empty state renders at the same width across the app.
        'flex w-full flex-col items-center text-center',
        variant === 'card' ? 'border-border bg-muted/20 rounded-lg border p-12' : 'py-16',
        className,
      )}
      {...props}
    >
      {illustration ? (
        <div data-slot="empty-state-illustration" className="text-foreground mb-5 [&_svg]:size-20 [&_svg]:stroke-[1.25]">
          {illustration}
        </div>
      ) : null}
      {icon && !illustration ? (
        <div data-slot="empty-state-icon" className="text-foreground/80 mb-4 [&_svg]:size-14 [&_svg]:stroke-[1.25]">
          {icon}
        </div>
      ) : null}
      <div className="flex max-w-sm flex-col gap-2">
        <p data-slot="empty-state-title" className="text-muted-foreground text-ui">
          {title}
        </p>
        {description ? (
          <p data-slot="empty-state-description" className="text-muted-foreground text-sm text-balance">
            {description}
          </p>
        ) : null}
      </div>
      {renderAction(action, actionSlot)}
      {suggestions?.length ? <Suggestions items={suggestions} label={suggestionsLabel} /> : null}
    </div>
  )
}

export { EmptyState, type EmptyStateProps, type EmptyStateSuggestion }
