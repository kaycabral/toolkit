'use client'

import { HighlightedTextarea } from '@cbrl/design'
import * as React from 'react'

const TOKENS = ['{nome}', '{horario}'] as const

export function HighlightedTextareaExample() {
  const [value, setValue] = React.useState('Olá {nome}, seu horário é às {horario}.')
  return (
    <div className="w-80">
      <HighlightedTextarea
        aria-label="Mensagem"
        value={value}
        tokens={TOKENS}
        onChange={(event) => {
          setValue(event.target.value)
        }}
      />
    </div>
  )
}
