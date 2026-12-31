import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Wallet } from 'lucide-react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ListSkeleton } from './list'
import { PageHeader } from './page-header'
import { StatCard } from './stat-card'

describe('StatCard', () => {
  it('shows label, value, a toned trend and a hint', () => {
    render(
      <StatCard
        label="Leads"
        value="128"
        icon={Wallet}
        trend={{ direction: 'up', label: '+12%', tone: 'positive' }}
        hint={
          <ul>
            <li>nos últimos 30 dias</li>
          </ul>
        }
      />,
    )
    // Block content is valid in the hint (a div, not a p).
    expect(screen.getByRole('list')).toBeInTheDocument()
    expect(screen.getByText('Leads')).toBeInTheDocument()
    expect(screen.getByText('128')).toBeInTheDocument()
    expect(screen.getByText('+12%')).toHaveClass('text-positive')
    expect(screen.getByText('nos últimos 30 dias')).toBeInTheDocument()
  })

  it('explains itself behind an "i" and holds a control in its corner', async () => {
    render(
      <StatCard
        label="Saldo"
        value="R$ 10"
        info="A soma das contas."
        action={<button type="button">Ocultar</button>}
      />,
    )
    expect(screen.getByRole('button', { name: 'Ocultar' })).toBeInTheDocument()
    expect(screen.queryByText('A soma das contas.')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Como é calculado' }))
    expect(screen.getByRole('dialog')).toHaveTextContent('A soma das contas.')
  })

  it('defaults the trend to neutral and works without extras', () => {
    const { rerender } = render(
      <StatCard label="Custo" value="R$ 10" trend={{ direction: 'flat', label: 'igual' }} />,
    )
    expect(screen.getByText('igual')).toHaveClass('text-muted-foreground')
    rerender(
      <StatCard
        label="Custo"
        value="R$ 10"
        trend={{ direction: 'down', label: '-3%', tone: 'negative' }}
      />,
    )
    expect(screen.getByText('-3%')).toHaveClass('text-negative')
    rerender(<StatCard label="Custo" value="R$ 10" />)
    expect(screen.queryByText('-3%')).not.toBeInTheDocument()
  })
})

describe('ListSkeleton', () => {
  it('draws the loading rows in the list frame, with or without the media tile', () => {
    const { rerender } = render(<ListSkeleton rows={4} />)
    expect(screen.getAllByRole('listitem', { hidden: true })).toHaveLength(4)
    rerender(<ListSkeleton rows={2} leading={false} bordered={false} />)
    expect(screen.getAllByRole('listitem', { hidden: true })).toHaveLength(2)
  })

  it('draws a round avatar in place of the square tile when asked', () => {
    const tileOf = (markup: string) => /<div[^>]*shrink-0[^>]*>/.exec(markup)?.[0] ?? ''
    const square = tileOf(renderToStaticMarkup(<ListSkeleton rows={1} />))
    const round = tileOf(renderToStaticMarkup(<ListSkeleton rows={1} leading="avatar" />))
    expect(square).toContain('rounded-lg')
    expect(square).not.toContain('rounded-full')
    expect(round).toContain('rounded-full')
    expect(round).toContain('size-8')
    expect(round).not.toContain('rounded-lg')
  })

  it('sizes each bar in the line box of the text it stands for, like a real row', () => {
    const view = renderToStaticMarkup(<ListSkeleton rows={1} />)
    const classOf = (slot: string) =>
      new RegExp(`data-slot="${slot}" class="([^"]*)"`).exec(view)?.[1]?.split(' ') ?? []
    expect(classOf('list-item-content')).toContain('gap-0.5')
    expect(classOf('list-item-title')).toEqual(
      expect.arrayContaining([
        'h-lh',
        'items-center',
        'text-sm',
        'leading-snug',
        'max-md:text-base',
      ]),
    )
    expect(classOf('list-item-description')).toEqual(
      expect.arrayContaining(['h-lh', 'items-center', 'text-xs', 'max-md:text-sm']),
    )
    expect(view).toMatch(
      /data-slot="list-item-trailing"[^>]*><span class="flex h-lh items-center">/,
    )
  })
})

describe('PageHeader primaryAction disabled', () => {
  it('shows the action disabled with its reason, never as the link', () => {
    render(
      <PageHeader
        title="Agenda"
        primaryAction={{
          label: 'Novo agendamento',
          disabled: true,
          disabledReason: 'Cadastre um serviço primeiro.',
          render: (children) => <a href="/novo">{children}</a>,
        }}
      />,
    )
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    const button = screen.getByRole('button', { name: 'Novo agendamento' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('title', 'Cadastre um serviço primeiro.')
  })
})
