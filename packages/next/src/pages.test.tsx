import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { ErrorPage, GlobalError, NotFoundPage } from './pages'

describe('ErrorPage', () => {
  it('renders pt-BR defaults as an alert with retry and home link', () => {
    const view = renderToStaticMarkup(<ErrorPage reset={vi.fn()} />)
    expect(view).toContain('role="alert"')
    expect(view).toContain('<h1')
    expect(view).toContain('Algo deu errado por aqui')
    expect(view).toContain('Tentar de novo')
    expect(view).toContain('href="/"')
    expect(view).toContain('Voltar ao início')
  })

  it('accepts custom copy and destination', () => {
    const view = renderToStaticMarkup(
      <ErrorPage
        reset={vi.fn()}
        homeHref="/imoveis"
        homeLabel="Ver imóveis"
        title="T"
        description="D"
      />,
    )
    expect(view).toContain('href="/imoveis"')
    expect(view).toContain('Ver imóveis')
    expect(view).toContain('>T</h1>')
    expect(view).toContain('>D</p>')
  })
})

describe('NotFoundPage', () => {
  it('renders defaults without alert role', () => {
    const view = renderToStaticMarkup(<NotFoundPage />)
    expect(view).not.toContain('role="alert"')
    expect(view).toContain('Página não encontrada')
    expect(view).toContain('href="/"')
  })

  it('accepts a custom home link', () => {
    const view = renderToStaticMarkup(<NotFoundPage homeHref="/painel" homeLabel="Ir ao painel" />)
    expect(view).toContain('href="/painel"')
    expect(view).toContain('Ir ao painel')
  })
})

describe('GlobalError', () => {
  it('renders its own document with pt-BR lang', () => {
    const view = renderToStaticMarkup(<GlobalError reset={vi.fn()} />)
    expect(view).toMatch(/^<html lang="pt-BR">.*<body>/)
    expect(view).toContain('role="alert"')
    expect(view).toContain('Algo deu errado')
  })

  it('accepts a custom lang', () => {
    expect(renderToStaticMarkup(<GlobalError reset={vi.fn()} lang="en" />)).toContain('lang="en"')
  })

  it('accepts a custom retry label', () => {
    const view = renderToStaticMarkup(<GlobalError reset={vi.fn()} retryLabel="Try again" />)
    expect(view).toContain('Try again')
    expect(view).not.toContain('Tentar de novo')
  })
})

describe('ErrorPage retryLabel', () => {
  it('overrides the retry button text', () => {
    const view = renderToStaticMarkup(<ErrorPage reset={vi.fn()} retryLabel="Try again" />)
    expect(view).toContain('Try again')
    expect(view).not.toContain('Tentar de novo')
  })
})
