'use client'

import { Avatar, AvatarFallback, Badge, Button, List, initials } from '@cbrl/design'
import { Inbox } from 'lucide-react'
import { useState } from 'react'

type Customer = {
  id: string
  name: string
  plan: 'Mensal' | 'Avulso'
  spent: string
  active: boolean
}

const CUSTOMERS: Customer[] = [
  { id: '1', name: 'Ana Souza', plan: 'Mensal', spent: 'R$ 320,00', active: true },
  { id: '2', name: 'Bruno Lima', plan: 'Avulso', spent: 'R$ 90,00', active: true },
  { id: '3', name: 'Carla Mendes', plan: 'Mensal', spent: 'R$ 280,00', active: false },
  { id: '4', name: 'Diego Rocha', plan: 'Avulso', spent: 'R$ 45,00', active: true },
  { id: '5', name: 'Elisa Prado', plan: 'Mensal', spent: 'R$ 410,00', active: true },
]

const PAGE_SIZE = 3

export function ListExample() {
  const [query, setQuery] = useState('')
  const [plan, setPlan] = useState('all')
  const [page, setPage] = useState(1)

  const filtered = CUSTOMERS.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) && (plan === 'all' || c.plan === plan),
  )
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const items = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className="w-full">
      <List
        items={items}
        getKey={(c) => c.id}
        renderItem={(c) => ({
          leading: (
            <Avatar>
              <AvatarFallback colorSeed={c.id}>{initials(c.name)}</AvatarFallback>
            </Avatar>
          ),
          title: c.name,
          badge: c.active ? null : <Badge tone="neutral">Inativo</Badge>,
          description: `Plano ${c.plan.toLowerCase()}`,
          trailing: c.spent,
        })}
        search={{
          value: query,
          onSearch: (v) => {
            setQuery(v)
            setPage(1)
          },
          placeholder: 'Buscar cliente',
        }}
        filters={[
          {
            key: 'plan',
            label: 'Plano',
            value: plan,
            onChange: (v) => {
              setPlan(v)
              setPage(1)
            },
            options: [
              { value: 'Mensal', label: 'Mensal' },
              { value: 'Avulso', label: 'Avulso' },
            ],
            allLabel: 'Todos os planos',
          },
        ]}
        pagination={{ page, pageCount, onPageChange: setPage }}
        filteredEmpty={{ title: 'Nenhum cliente encontrado', description: 'Tente outra busca.' }}
      />
    </div>
  )
}

export function ListEmptyExample() {
  return (
    <div className="w-full">
      <List
        items={[] as Customer[]}
        getKey={(c) => c.id}
        renderItem={(c) => ({ title: c.name })}
        empty={{
          icon: <Inbox />,
          title: 'Nenhum cliente ainda',
          description: 'Cadastre o primeiro para acompanhar visitas e gastos.',
          actionSlot: <Button>Novo cliente</Button>,
        }}
      />
    </div>
  )
}

export function ListLoadingExample() {
  return (
    <div className="w-full">
      <List
        items={[] as Customer[]}
        getKey={(c) => c.id}
        renderItem={(c) => ({ title: c.name })}
        loading
        loadingCount={3}
      />
    </div>
  )
}
