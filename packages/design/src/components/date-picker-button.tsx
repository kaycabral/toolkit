'use client'

import { CalendarDays } from 'lucide-react'
import * as React from 'react'

import { Button } from './button'
import { Calendar } from './calendar'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

type DatePickerButtonProps = {
  /** Selected day. */
  value?: Date
  /** Fired with the picked day (or today, from the footer); the popover closes. */
  onValueChange: (date: Date) => void
  /** Accessible name of the trigger (and its tooltip). */
  label?: string
  /** Footer button text. */
  todayLabel?: string
  /** Trigger content; defaults to a calendar icon (icon button). */
  children?: React.ReactNode
  /** Trigger button variant. */
  variant?: React.ComponentProps<typeof Button>['variant']
  align?: React.ComponentProps<typeof PopoverContent>['align']
  disabled?: boolean
  className?: string
  /** Injectable clock for "today" (tests, time zones). */
  today?: () => Date
}

/**
 * Jump-to-date button, as Claude's calendar toolbar: an icon trigger opening
 * a month `Calendar` with a "Hoje" footer.
 */
function DatePickerButton({
  value,
  onValueChange,
  label = 'Escolher data',
  todayLabel = 'Hoje',
  children,
  variant = 'ghost',
  align = 'end',
  disabled,
  className,
  today = () => new Date(),
}: DatePickerButtonProps) {
  const [open, setOpen] = React.useState(false)
  const [month, setMonth] = React.useState<Date | undefined>(value)

  const pick = (date: Date) => {
    onValueChange(date)
    setOpen(false)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setMonth(value)
        setOpen(next)
      }}
    >
      <PopoverTrigger asChild>
        <Button
          data-slot="date-picker-button"
          variant={variant}
          size={children ? 'default' : 'icon'}
          aria-label={label}
          title={label}
          disabled={disabled}
          className={className}
        >
          {children ?? <CalendarDays aria-hidden />}
        </Button>
      </PopoverTrigger>
      <PopoverContent align={align} aria-label={label} className="w-auto p-0">
        <Calendar
          mode="single"
          required
          selected={value}
          month={month}
          onMonthChange={setMonth}
          onSelect={pick}
        />
        <div className="border-border-subtle flex justify-end border-t p-2">
          <Button variant="ghost" size="sm" onClick={() => pick(today())}>
            {todayLabel}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export { DatePickerButton, type DatePickerButtonProps }
