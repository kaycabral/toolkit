'use client'

import { Calendar } from '@cbrl/design'
import * as React from 'react'

export function CalendarExample() {
  const [date, setDate] = React.useState<Date | undefined>(new Date())
  return <Calendar mode="single" selected={date} onSelect={setDate} />
}

export function CalendarDropdownExample() {
  const [date, setDate] = React.useState<Date | undefined>(undefined)
  return <Calendar mode="single" captionLayout="dropdown" selected={date} onSelect={setDate} />
}
