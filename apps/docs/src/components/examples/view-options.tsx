'use client'

import { SortMenu, ViewToggle, type ViewMode } from '@cbrl/design'
import { useState } from 'react'

const OPTIONS = [
  { value: 'recent', label: 'Atividade recente' },
  { value: 'name', label: 'Nome' },
  { value: 'created', label: 'Data de criação' },
]

export function ViewOptionsExample() {
  const [sort, setSort] = useState('recent')
  const [grouped, setGrouped] = useState(false)
  const [view, setView] = useState<ViewMode>('grid')

  return (
    <>
      <SortMenu
        options={OPTIONS}
        value={sort}
        onValueChange={setSort}
        group={{ label: 'Agrupar por tipo', checked: grouped, onCheckedChange: setGrouped }}
      />
      <ViewToggle value={view} onValueChange={setView} />
    </>
  )
}
