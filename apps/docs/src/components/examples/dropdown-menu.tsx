'use client'

import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuDrill,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@cbrl/design'
import { ListFilter } from 'lucide-react'
import { useState } from 'react'

const SORTS = { recent: 'Mais recentes', name: 'Nome', value: 'Valor' } as const
type Sort = keyof typeof SORTS

function isSort(value: string): value is Sort {
  return value in SORTS
}

export function DropdownMenuDrillExample() {
  const [sort, setSort] = useState<Sort>('recent')
  const [archived, setArchived] = useState(false)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          <ListFilter data-icon="inline-start" />
          Exibição
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuDrill label="Ordenar por" value={SORTS[sort]}>
          <DropdownMenuRadioGroup
            value={sort}
            onValueChange={(v) => {
              if (isSort(v)) setSort(v)
            }}
          >
            {Object.entries(SORTS).map(([key, label]) => (
              <DropdownMenuRadioItem key={key} value={key}>
                {label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuDrill>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Mostrar</DropdownMenuLabel>
        <DropdownMenuCheckboxItem checked={archived} onCheckedChange={setArchived}>
          Arquivados
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
