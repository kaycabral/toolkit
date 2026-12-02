'use client'

import { DatePickerButton } from '@cbrl/design'
import * as React from 'react'

export function DatePickerButtonExample({ withLabel = false }: { withLabel?: boolean }) {
  const [date, setDate] = React.useState(new Date())
  return (
    <DatePickerButton
      value={date}
      onValueChange={setDate}
      label="Escolher data"
      variant={withLabel ? 'outline' : 'ghost'}
    >
      {withLabel ? date.toLocaleDateString('pt-BR') : undefined}
    </DatePickerButton>
  )
}
