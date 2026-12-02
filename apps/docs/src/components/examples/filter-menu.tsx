'use client'

import type { FilterMenuFilter } from '@cbrl/design'
import { EmptyState, FilterMenu, PageToolbar } from '@cbrl/design'
import * as React from 'react'

type Item = {
  name: string
  owner: 'me' | 'team'
  type: 'doc' | 'slides' | 'sheet'
  opened: string
  pinned: boolean
}

const ITEMS: Item[] = [
  { name: 'Plano do trimestre', owner: 'me', type: 'doc', opened: '2026-12-01', pinned: true },
  {
    name: 'Apresentação de vendas',
    owner: 'team',
    type: 'slides',
    opened: '2026-11-20',
    pinned: false,
  },
  { name: 'Orçamento 2027', owner: 'me', type: 'sheet', opened: '2026-10-05', pinned: false },
]

const TYPES = [
  { value: 'doc', label: 'Documentos' },
  { value: 'slides', label: 'Apresentações' },
  { value: 'sheet', label: 'Planilhas' },
] as const

const PRESETS = [
  { key: 'month', label: 'Este mês', from: '2026-12-01', to: '2026-12-31' },
  { key: 'last', label: 'Mês passado', from: '2026-11-01', to: '2026-11-30' },
]

function Results({ items, onClear }: { items: Item[]; onClear: () => void }) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="Nenhum item corresponde a esses filtros."
        action={{ label: 'Limpar filtros', onClick: onClear }}
      />
    )
  }
  return (
    <ul className="divide-border divide-y text-sm">
      {items.map((item) => (
        <li key={item.name} className="py-2">
          {item.name}
        </li>
      ))}
    </ul>
  )
}

/** Many filters (Claude's Artefatos): each row opens a side menu. */
export function FilterMenuExample() {
  const [owner, setOwner] = React.useState('')
  const [types, setTypes] = React.useState<string[]>([])
  const [period, setPeriod] = React.useState({ from: '', to: '' })
  const [pinned, setPinned] = React.useState(false)

  const filters: FilterMenuFilter[] = [
    {
      key: 'owner',
      label: 'Proprietário',
      value: owner,
      options: [
        { value: '', label: 'Qualquer pessoa' },
        { value: 'me', label: 'Eu' },
        { value: 'team', label: 'Equipe' },
      ],
      onChange: setOwner,
    },
    {
      key: 'type',
      kind: 'multi',
      label: 'Tipo',
      values: types,
      options: TYPES.map((t) => ({
        ...t,
        count: ITEMS.filter((i) => i.type === t.value).length,
      })),
      onChange: setTypes,
    },
    {
      key: 'opened',
      kind: 'period',
      label: 'Data de abertura',
      from: period.from,
      to: period.to,
      presets: PRESETS,
      onChange: (from, to) => setPeriod({ from, to }),
    },
    { key: 'pinned', kind: 'toggle', label: 'Fixados', checked: pinned, onChange: setPinned },
  ]
  const activeCount =
    (owner ? 1 : 0) + (types.length ? 1 : 0) + (period.from || period.to ? 1 : 0) + (pinned ? 1 : 0)
  const clear = () => {
    setOwner('')
    setTypes([])
    setPeriod({ from: '', to: '' })
    setPinned(false)
  }
  const items = ITEMS.filter(
    (i) =>
      (!owner || i.owner === owner) &&
      (!types.length || types.includes(i.type)) &&
      (!period.from || i.opened >= period.from) &&
      (!period.to || i.opened <= period.to) &&
      (!pinned || i.pinned),
  )

  return (
    <div className="flex w-full flex-col gap-4">
      <PageToolbar>
        <FilterMenu filters={filters} activeCount={activeCount} onClear={clear} />
      </PageToolbar>
      <Results items={items} onClear={clear} />
    </div>
  )
}

/** Few options (Claude's Agendados): labelled sections in one menu. */
export function FilterMenuFlatExample() {
  const [owner, setOwner] = React.useState('')
  const [type, setType] = React.useState('')
  const [pinned, setPinned] = React.useState(false)

  const filters: FilterMenuFilter[] = [
    {
      key: 'owner',
      label: 'Origem',
      value: owner,
      options: [
        { value: '', label: 'Todos' },
        { value: 'me', label: 'Meus' },
        { value: 'team', label: 'Equipe' },
      ],
      onChange: setOwner,
    },
    {
      key: 'type',
      label: 'Tipo',
      value: type,
      options: [{ value: '', label: 'Todos' }, ...TYPES],
      onChange: setType,
    },
    {
      key: 'pinned',
      kind: 'toggle',
      label: 'Mostrar só fixados',
      description: 'Os que você fixou na barra lateral',
      checked: pinned,
      onChange: setPinned,
    },
  ]
  const activeCount = (owner ? 1 : 0) + (type ? 1 : 0) + (pinned ? 1 : 0)
  const clear = () => {
    setOwner('')
    setType('')
    setPinned(false)
  }
  const items = ITEMS.filter(
    (i) => (!owner || i.owner === owner) && (!type || i.type === type) && (!pinned || i.pinned),
  )

  return (
    <div className="flex w-full flex-col gap-4">
      <PageToolbar>
        <FilterMenu filters={filters} activeCount={activeCount} onClear={clear} layout="flat" />
      </PageToolbar>
      <Results items={items} onClear={clear} />
    </div>
  )
}
