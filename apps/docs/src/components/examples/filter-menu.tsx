'use client'

import type { FilterMenuFilter } from '@cbrl/design'
import { FilterMenu } from '@cbrl/design'
import * as React from 'react'

const STATUS = [
  { value: '', label: 'Todos' },
  { value: 'open', label: 'Abertos' },
  { value: 'done', label: 'Concluídos' },
]

const PRESETS = [
  { key: 'jan', label: 'Janeiro', from: '2026-01-01', to: '2026-01-31' },
  { key: 'fev', label: 'Fevereiro', from: '2026-02-01', to: '2026-02-28' },
]

export function FilterMenuExample() {
  const [status, setStatus] = React.useState('')
  const [period, setPeriod] = React.useState({ from: '', to: '' })

  const filters: FilterMenuFilter[] = [
    { key: 'status', label: 'Status', value: status, options: STATUS, onChange: setStatus },
    {
      key: 'period',
      kind: 'period',
      label: 'Período',
      from: period.from,
      to: period.to,
      presets: PRESETS,
      onChange: (from, to) => {
        setPeriod({ from, to })
      },
    },
  ]
  const activeCount = (status ? 1 : 0) + (period.from || period.to ? 1 : 0)

  return (
    <FilterMenu
      filters={filters}
      activeCount={activeCount}
      onClear={() => {
        setStatus('')
        setPeriod({ from: '', to: '' })
      }}
    />
  )
}
