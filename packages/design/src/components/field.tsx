'use client'

import { cva, type VariantProps } from 'class-variance-authority'
import { Info } from 'lucide-react'
import * as React from 'react'

import { cn } from '../lib/cn'
import { Label } from './label'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { Separator } from './separator'

function FieldSet({ className, ...props }: React.ComponentProps<'fieldset'>) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn(
        'flex flex-col gap-4 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3',
        className,
      )}
      {...props}
    />
  )
}

function FieldLegend({
  className,
  variant = 'legend',
  ...props
}: React.ComponentProps<'legend'> & { variant?: 'legend' | 'label' }) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        'mb-3 font-medium data-[variant=label]:text-sm data-[variant=legend]:text-base',
        className,
      )}
      {...props}
    />
  )
}

function FieldGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        // cbrl: gap-6 (24px) instead of shadcn's gap-7 — denser forms read
        // better with our smaller (h-8) inputs.
        'group/field-group @container/field-group flex w-full flex-col gap-6 data-[slot=checkbox-group]:gap-3 [&>[data-slot=field-group]]:gap-4',
        className,
      )}
      {...props}
    />
  )
}

const fieldVariants = cva('group/field data-[invalid=true]:text-destructive flex w-full gap-3', {
  variants: {
    orientation: {
      vertical: 'flex-col gap-2 [&>*]:w-full [&>.sr-only]:w-auto',
      horizontal: [
        'flex-row items-center',
        '[&>[data-slot=field-label]]:flex-auto',
        'has-[>[data-slot=field-content]]:items-start has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio],[data-slot=switch]]:mt-px',
      ],
      responsive: [
        'flex-col @md/field-group:flex-row @md/field-group:items-center [&>*]:w-full @md/field-group:[&>*]:w-auto [&>.sr-only]:w-auto',
        '@md/field-group:[&>[data-slot=field-label]]:flex-auto',
      ],
    },
  },
  defaultVariants: { orientation: 'vertical' },
})

function Field({
  className,
  orientation = 'vertical',
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof fieldVariants>) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  )
}

function FieldContent({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="field-content"
      className={cn('group/field-content flex flex-1 flex-col gap-1.5 leading-snug', className)}
      {...props}
    />
  )
}

// Static explanation of a field, behind an info icon instead of a paragraph
// under the label. A popover (not a tooltip) so a tap opens it on touch; the
// text also lives in a hidden node that the trigger (and, through
// `FieldLabel`'s `htmlFor`, the control) reference via aria-describedby.
function FieldInfo({
  children,
  className,
  id,
  label = 'Mais informações',
}: {
  children: React.ReactNode
  className?: string
  id?: string
  label?: string
}) {
  const autoId = React.useId()
  const descriptionId = id ?? `${autoId}-info`
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-slot="field-info"
          aria-label={label}
          aria-describedby={descriptionId}
          className={cn(
            'text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 inline-flex size-5 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-[3px] [&_svg]:size-3.5',
            className,
          )}
        >
          <Info aria-hidden />
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        data-slot="field-info-content"
        className="w-72 p-3 text-xs leading-normal font-normal"
      >
        {children}
      </PopoverContent>
      <span id={descriptionId} hidden>
        {children}
      </span>
    </Popover>
  )
}

function useDescribedBy(controlId: string | undefined, descriptionId: string, active: boolean) {
  React.useEffect(() => {
    if (!active || !controlId) return
    const control = document.getElementById(controlId)
    if (!control) return
    const current = (control.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean)
    if (current.includes(descriptionId)) return
    control.setAttribute('aria-describedby', [...current, descriptionId].join(' '))
    return () => {
      const next = (control.getAttribute('aria-describedby') ?? '')
        .split(' ')
        .filter((token) => token && token !== descriptionId)
      if (next.length > 0) control.setAttribute('aria-describedby', next.join(' '))
      else control.removeAttribute('aria-describedby')
    }
  }, [active, controlId, descriptionId])
}

function FieldLabel({
  className,
  required,
  info,
  infoLabel,
  children,
  ...props
}: React.ComponentProps<typeof Label> & {
  required?: boolean
  /** Static explanation shown behind an info icon next to the label. */
  info?: React.ReactNode
  /** Accessible name of the info button. Defaults to "Mais informações". */
  infoLabel?: string
}) {
  const autoId = React.useId()
  const descriptionId = `${autoId}-info`
  const hasInfo = info !== undefined && info !== null && info !== false
  useDescribedBy(props.htmlFor, descriptionId, hasInfo)
  const text = required ? (
    <span className="inline-flex items-center gap-1.5">
      {children}
      <span aria-hidden className="text-destructive">
        *
      </span>
    </span>
  ) : (
    children
  )
  const label = (
    <Label
      data-slot={hasInfo ? 'field-label-text' : 'field-label'}
      className={cn(
        'group/field-label peer/field-label flex w-fit gap-2 leading-snug group-data-[disabled=true]/field:opacity-50 has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-md',
        className,
      )}
      {...props}
    >
      {text}
    </Label>
  )
  if (!hasInfo) return label
  // The info button sits beside the <label>, not inside it, so it never joins
  // the control's accessible name nor toggles the control when tapped.
  return (
    <div data-slot="field-label" className="flex w-fit items-center gap-1">
      {label}
      <FieldInfo id={descriptionId} label={infoLabel}>
        {info}
      </FieldInfo>
    </div>
  )
}

// Shares data-slot="field-label" with FieldLabel on purpose: the horizontal
// `fieldVariants` layout targets `[&>[data-slot=field-label]]`, so a title and a
// real label must both opt into that rule. Not a copy-paste bug — keep aligned.
function FieldTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="field-label"
      className={cn(
        'flex w-fit items-center gap-2 text-sm leading-snug font-medium group-data-[disabled=true]/field:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

function FieldDescription({ className, ...props }: React.ComponentProps<'p'>) {
  return (
    <p
      data-slot="field-description"
      className={cn(
        // cbrl convention: descriptions are text-xs (smaller than shadcn's
        // text-sm default) for a tighter, consistent helper-text size.
        'text-muted-foreground text-xs leading-normal font-normal group-has-[[data-orientation=horizontal]]/field:text-balance',
        className,
      )}
      {...props}
    />
  )
}

function FieldSeparator({ children, className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="field-separator"
      data-content={!!children}
      className={cn(
        'relative -my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2',
        className,
      )}
      {...props}
    >
      <Separator className="absolute inset-0 top-1/2" />
      {children ? (
        <span
          className="bg-background text-muted-foreground relative mx-auto block w-fit px-2"
          data-slot="field-separator-content"
        >
          {children}
        </span>
      ) : null}
    </div>
  )
}

function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<'div'> & {
  errors?: Array<{ message?: string } | undefined>
}) {
  const content = React.useMemo(() => {
    if (children) return children
    if (!errors) return null
    const list = errors.filter((e): e is { message?: string } => e !== undefined)
    if (list.length === 1 && list[0]?.message) return list[0].message
    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {list.map((e, i) => (e?.message ? <li key={i}>{e.message}</li> : null))}
      </ul>
    )
  }, [children, errors])

  if (!content) return null

  return (
    <div
      role="alert"
      data-slot="field-error"
      className={cn('text-destructive text-sm font-normal', className)}
      {...props}
    >
      {content}
    </div>
  )
}

export {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldInfo,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
  useDescribedBy,
}
