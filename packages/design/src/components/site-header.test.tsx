import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { AuthLayout, SITE_CONTAINER, SiteBrand, SiteHeader } from './site-header'

describe('SiteHeader', () => {
  it('pins the brand left and the actions right on the site container', () => {
    render(
      <SiteHeader
        brand={
          <SiteBrand href="/" mark={<svg aria-hidden="true" />}>
            Acme
          </SiteBrand>
        }
        actions={<a href="/login">Entrar</a>}
      />,
    )
    const header = screen.getByRole('banner')
    expect(header).toHaveClass('sticky', 'top-0')
    expect(SITE_CONTAINER).toBe('mx-auto w-full max-w-7xl px-6')
    expect(screen.getByRole('link', { name: 'Acme' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Entrar' })).toBeVisible()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <SiteHeader
        brand={
          <SiteBrand href="/" mark={<svg aria-hidden="true" />}>
            Acme
          </SiteBrand>
        }
      />,
    )
    await expectNoA11yViolations(container)
  })
})

describe('AuthLayout', () => {
  it('stacks the site header, the split screen and what comes after', () => {
    render(
      <AuthLayout
        brand={
          <SiteBrand href="/" mark={<svg aria-hidden="true" />}>
            Acme
          </SiteBrand>
        }
        headerActions={<button type="button">Experimente</button>}
        visual={<span>foto</span>}
        after={<section aria-label="Planos" />}
      >
        <h1>Entrar</h1>
      </AuthLayout>,
    )
    expect(screen.getByRole('banner')).toHaveAttribute('data-slot', 'site-header')
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
    expect(screen.getByText('foto')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Planos' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Experimente' })).toBeVisible()
  })
})
