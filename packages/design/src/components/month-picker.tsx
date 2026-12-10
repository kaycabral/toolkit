'use client'

import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import * as React from 'react'

import { cn } from '../lib/cn'
import { Button } from './button'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
] as const

/** `YYYY-MM`, the value format of `<input type="month">`. */
type MonthValue = string

function parse(value: string | undefined): { year: number; month: number } | null {
  const match = value ? /^(\d{4})-(\d{2})$/.exec(value) : null
  if (!match) return null
  const month = Number(match[2]) - 1
  return month >= 0 && month < 12 ? { year: Number(match[1]), month } : null
}

function format(year: number, month: number): MonthValue {
  return `${year}-${String(month + 1).padStart(2, '0')}`
}

/** "março de 2026", as pt-BR writes a month. */
function formatMonthLabel(value: string | undefined): string | null {
  const parsed = parse(value)
  return parsed ? `${MONTHS[parsed.month]} de ${parsed.year}` : null
}

type MonthPickerProps = Omit<
  React.ComponentProps<'button'>,
  'value' | 'defaultValue' | 'onChange'
> & {
  /** Selected month, `YYYY-MM` (same as `<input type="month">`). */
  value?: MonthValue
  onValueChange: (value: MonthValue) => void
  /** Earliest / latest selectable month, `YYYY-MM`. */
  min?: MonthValue
  max?: MonthValue
  placeholder?: string
  /** Submits the value with a form under this name. */
  name?: string
  /** Footer button that picks the current month. */
  currentLabel?: string
  /** Injectable clock for the current month (tests, time zones). */
  today?: () => Date
}

/**
 * pt-BR month field (in place of the native `<input type="month">`): a field
 * showing "março de 2026" that opens a year with its twelve months.
 */
function MonthPicker({
  value,
  onValueChange,
  min,
  max,
  placeholder = 'Escolher mês',
  name,
  currentLabel = 'Este mês',
  today = () => new Date(),
  disabled,
  className,
  ...props
}: MonthPickerProps) {
  const [open, setOpen] = React.useState(false)
  const selected = parse(value)
  const [year, setYear] = React.useState(() => selected?.year ?? today().getFullYear())
  const label = formatMonthLabel(value)
  const lo = min ?? '0000-01'
  const hi = max ?? '9999-12'
  const allowed = (key: string) => key >= lo && key <= hi

  const pick = (key: MonthValue) => {
    onValueChange(key)
    setOpen(false)
  }
  const now = today()
  const current = format(now.getFullYear(), now.getMonth())

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setYear(selected?.year ?? now.getFullYear())
        setOpen(next)
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          data-slot="month-picker"
          disabled={disabled}
          className={cn(
            'border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30 flex h-8 w-full min-w-0 items-center justify-between gap-2 rounded-lg border bg-transparent px-2.5 text-left text-base transition-colors outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-50 md:text-sm',
            className,
          )}
          {...props}
        >
          <span
            className={cn('truncate first-letter:uppercase', !label && 'text-muted-foreground')}
          >
            {label ?? placeholder}
          </span>
          <CalendarDays aria-hidden className="text-muted-foreground size-4 shrink-0" />
        </button>
      </PopoverTrigger>
      {name ? <input type="hidden" name={name} value={value ?? ''} /> : null}
      <PopoverContent align="start" className="w-72 p-3">
        <div className="mb-2 flex items-center justify-between">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Ano anterior"
            disabled={String(year - 1) < lo.slice(0, 4)}
            onClick={() => setYear(year - 1)}
          >
            <ChevronLeft aria-hidden />
          </Button>
          <span className="text-sm font-medium" aria-live="polite">
            {year}
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Próximo ano"
            disabled={String(year + 1) > hi.slice(0, 4)}
            onClick={() => setYear(year + 1)}
          >
            <ChevronRight aria-hidden />
          </Button>
        </div>
        <div role="group" aria-label={String(year)} className="grid grid-cols-3 gap-1">
          {MONTHS.map((month, index) => {
            const key = format(year, index)
            const isSelected = key === value
            return (
              <Button
                key={month}
                variant={isSelected ? 'default' : 'ghost'}
                size="sm"
                aria-label={`${month} de ${year}`}
                aria-pressed={isSelected}
                disabled={!allowed(key)}
                className={cn('capitalize', key === current && !isSelected && 'text-interactive')}
                onClick={() => pick(key)}
              >
                {month.slice(0, 3)}
              </Button>
            )
          })}
        </div>
        <div className="border-border-subtle mt-2 flex justify-end border-t pt-2">
          <Button
            variant="ghost"
            size="sm"
            disabled={!allowed(current)}
            onClick={() => pick(current)}
          >
            {currentLabel}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export { formatMonthLabel, MonthPicker, type MonthPickerProps, type MonthValue }
