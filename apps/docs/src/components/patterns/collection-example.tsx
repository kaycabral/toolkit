'use client'

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  ItemCard,
  PageHeader,
  SortMenu,
  ViewToggle,
  type ViewMode,
} from '@cbrl/design'
import { FolderIcon, MoreHorizontalIcon, PlusIcon } from 'lucide-react'
import { useMemo, useState } from 'react'

const projects = [
  { id: 1, name: 'Site institucional', updated: 3 },
  { id: 2, name: 'Relatório trimestral', updated: 1 },
  { id: 3, name: 'Onboarding de clientes', updated: 12 },
  { id: 4, name: 'Campanha de verão', updated: 7 },
]

const sortOptions = [
  { value: 'recent', label: 'Atividade recente' },
  { value: 'name', label: 'Nome' },
]

/** PageHeader + toolbar (SortMenu, ViewToggle) + ItemCard grid, all from the DS. */
export function CollectionExample() {
  const [sort, setSort] = useState('recent')
  const [view, setView] = useState<ViewMode>('grid')

  const items = useMemo(
    () =>
      [...projects].sort((a, b) =>
        sort === 'name' ? a.name.localeCompare(b.name) : a.updated - b.updated,
      ),
    [sort],
  )

  return (
    <div className="flex w-full flex-col gap-6">
      <PageHeader
        title="Projetos"
        titleSize="display"
        toolbar={
          <>
            <SortMenu options={sortOptions} value={sort} onValueChange={setSort} />
            <ViewToggle value={view} onValueChange={setView} />
            <Button>
              <PlusIcon data-icon="inline-start" />
              Novo projeto
            </Button>
          </>
        }
      />
      <div className={view === 'grid' ? 'grid gap-3 sm:grid-cols-2' : 'flex flex-col gap-2'}>
        {items.map((p) => (
          <ItemCard
            key={p.id}
            icon={<FolderIcon />}
            title={p.name}
            meta={`Atualizado há ${p.updated} dias`}
            actions={
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon-sm" aria-label={`Ações de ${p.name}`}>
                    <MoreHorizontalIcon />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Renomear</DropdownMenuItem>
                  <DropdownMenuItem>Arquivar</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            }
          />
        ))}
      </div>
    </div>
  )
}
