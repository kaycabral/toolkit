'use client'

import { Button, PageToolbar, ToolbarSearch } from '@cbrl/design'
import * as React from 'react'

const NAMES = ['Ana Souza', 'Bruno Lima', 'Carla Dias', 'Diego Alves', 'Elisa Rocha']

export function ToolbarSearchExample() {
  const [query, setQuery] = React.useState('')
  const shown = NAMES.filter((name) => name.toLowerCase().includes(query.toLowerCase()))
  return (
    <div className="w-full">
      <PageToolbar>
        <ToolbarSearch value={query} onSearch={setQuery} placeholder="Buscar clientes" />
        <Button>Novo cliente</Button>
      </PageToolbar>
      <ul className="text-muted-foreground mt-4 text-sm">
        {shown.map((name) => (
          <li key={name} className="py-1">
            {name}
          </li>
        ))}
      </ul>
    </div>
  )
}
