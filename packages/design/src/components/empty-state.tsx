import { Plus } from 'lucide-react'
import type * as React from 'react'

import { cn } from '../lib/cn'
import { FloatingAction } from './app-bar'
import { Button } from './button'
import { typographyVariants } from './typography'

type EmptyStateAction = {
  label: string
  /** Icon of the phone's floating pill, as the page header's create action. Defaults to `Plus`. */
  icon?: React.ComponentType<{ className?: string }>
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
  /** Templates / suggestions listed under a rule, in two columns on md+. */
  suggestions?: EmptyStateSuggestion[]
  /** Accessible name of the suggestion list. */
  suggestionsLabel?: string
  /**
   * Where the action goes on phones: `floating` moves it to the floating pill;
   * `inline` keeps the button under the copy on every screen (e.g. an upgrade
   * call that must never hide behind the page's own pill). Left out, the DS
   * deduces it: only a creation (a label like "Criar…", "Adicionar…", "Novo…",
   * or an action with its own `icon`) floats, and never from inside a card,
   * dialog or sheet — "Tentar de novo" or "Limpar filtros" stay inline.
   */
  actionPlacement?: 'floating' | 'inline'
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
        <span className={typographyVariants({ variant: 'section' })}>{suggestion.title}</span>
        {suggestion.description ? (
          <span className={typographyVariants({ variant: 'muted' })}>{suggestion.description}</span>
        ) : null}
        {suggestion.meta ? (
          <span
            className={cn(
              typographyVariants({ variant: 'muted' }),
              'mt-1 inline-flex items-center gap-1 [&_svg]:size-3.5',
            )}
          >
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
// Phones: the action is the floating pill, as every other screen action —
// unless the page already floats one (its create action), which then wins.
const EMPTY_FAB = cn(
  '[body:has([data-slot=floating-action]:not([data-empty-action]))_&]:hidden',
  // Deduced placement only: an empty state inside a card or dialog is a
  // section, not the screen — its action stays with it.
  'group-data-[auto-placement]/empty-state:[[data-slot=card]_&]:hidden group-data-[auto-placement]/empty-state:[[role=dialog]_&]:hidden',
)
// The phone button that comes back when the pill is held back above.
const EMPTY_BUTTON = cn(
  'mt-4 max-md:hidden',
  'group-data-[auto-placement]/empty-state:max-md:[[data-slot=card]_&]:inline-flex group-data-[auto-placement]/empty-state:max-md:[[role=dialog]_&]:inline-flex',
)

// Verbs (pt-BR and en) that start a creation — what the floating "+" means.
const CREATE_LABEL =
  /^(criar|crie|adicionar|adicione|novo|nova|cadastrar|cadastre|convidar|convide|agendar|agende|importar|importe|registrar|registre|lançar|lance|abrir|create|add|new|invite|import|schedule)\b/i

function deducePlacement(action: EmptyStateAction | undefined): 'floating' | 'inline' {
  if (!action) return 'floating'
  return action.icon || CREATE_LABEL.test(action.label.trim()) ? 'floating' : 'inline'
}

function renderAction(
  action: EmptyStateAction | undefined,
  actionSlot: React.ReactNode | undefined,
  inline = false,
): React.ReactNode {
  if (inline) return renderInlineAction(action, actionSlot)
  if (actionSlot) {
    return (
      <>
        <Button asChild variant="secondary" className={EMPTY_BUTTON}>
          {actionSlot}
        </Button>
        <FloatingAction asChild data-empty-action="" className={EMPTY_FAB}>
          {actionSlot}
        </FloatingAction>
      </>
    )
  }
  if (!action) return null
  const Icon = action.icon ?? Plus
  const fabContent = (
    <>
      <Icon aria-hidden />
      {action.label}
    </>
  )
  if (action.href) {
    return (
      <>
        <Button asChild variant="secondary" className={EMPTY_BUTTON}>
          <a href={action.href}>{action.label}</a>
        </Button>
        <FloatingAction asChild data-empty-action="" className={EMPTY_FAB}>
          <a href={action.href}>{fabContent}</a>
        </FloatingAction>
      </>
    )
  }
  return (
    <>
      <Button type="button" variant="secondary" onClick={action.onClick} className={EMPTY_BUTTON}>
        {action.label}
      </Button>
      <FloatingAction data-empty-action="" className={EMPTY_FAB} onClick={action.onClick}>
        {fabContent}
      </FloatingAction>
    </>
  )
}

function renderInlineAction(
  action: EmptyStateAction | undefined,
  actionSlot: React.ReactNode | undefined,
): React.ReactNode {
  if (actionSlot) {
    return (
      <Button asChild variant="secondary" className="mt-4">
        {actionSlot}
      </Button>
    )
  }
  if (!action) return null
  const Icon = action.icon
  const content = (
    <>
      {Icon ? <Icon aria-hidden /> : null}
      {action.label}
    </>
  )
  if (action.href) {
    return (
      <Button asChild variant="secondary" className="mt-4">
        <a href={action.href}>{content}</a>
      </Button>
    )
  }
  return (
    <Button type="button" variant="secondary" onClick={action.onClick} className="mt-4">
      {content}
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
  suggestions,
  suggestionsLabel,
  actionPlacement,
  className,
  ...props
}: EmptyStateProps) {
  const placement = actionPlacement ?? deducePlacement(action)
  return (
    <div
      data-slot="empty-state"
      data-auto-placement={actionPlacement ? undefined : ''}
      className={cn(
        'group/empty-state',
        // `w-full` so it always fills its container (max width available) and
        // never shrinks to content width inside a flex `items-center` parent —
        // every empty state renders at the same width across the app.
        'flex w-full flex-col items-center py-16 text-center',
        // Phones: fill the rest of the screen and sit in its vertical middle.
        'max-md:flex-1 max-md:justify-center',
        className,
      )}
      {...props}
    >
      {illustration ? (
        <div data-slot="empty-state-illustration" className="text-foreground mb-5 [&_svg]:size-20">
          {illustration}
        </div>
      ) : null}
      {icon && !illustration ? (
        <div data-slot="empty-state-icon" className="text-foreground/80 mb-4 [&_svg]:size-14">
          {icon}
        </div>
      ) : null}
      <div className="flex max-w-sm flex-col gap-2">
        <p data-slot="empty-state-title" className={typographyVariants({ variant: 'muted' })}>
          {title}
        </p>
        {description ? (
          <p
            data-slot="empty-state-description"
            className={cn(typographyVariants({ variant: 'muted' }), 'text-balance')}
          >
            {description}
          </p>
        ) : null}
      </div>
      {renderAction(action, actionSlot, placement === 'inline')}
      {suggestions?.length ? <Suggestions items={suggestions} label={suggestionsLabel} /> : null}
    </div>
  )
}

export { EmptyState, type EmptyStateProps, type EmptyStateSuggestion }
