import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { AuthCard, AuthLegalNotice, AuthPanel } from './auth-sign-in'
import { Divider } from './divider'
import { SocialButton } from './social-button'

describe('AuthPanel', () => {
  it('renders the greeting as the page heading above its children', () => {
    render(
      <AuthPanel title="Entre na sua conta" description="Seu caixa num lugar só.">
        <button type="button">Continuar</button>
      </AuthPanel>,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Entre na sua conta' })).toBeVisible()
    expect(screen.getByText('Seu caixa num lugar só.')).toHaveAttribute('data-slot', 'subtitle')
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeInTheDocument()
  })

  it('swaps the narrow copy for the wide one from md up', () => {
    render(<AuthPanel title="Entrar" description="Curto." descriptionWide="Bem mais longo." />)
    expect(screen.getByText('Curto.')).toHaveClass('md:hidden')
    expect(screen.getByText('Bem mais longo.')).toHaveClass('hidden', 'md:block')
  })

  it('renders only the heading without a description', () => {
    render(<AuthPanel title="Entrar" />)
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeVisible()
    expect(screen.queryByRole('paragraph')).not.toBeInTheDocument()
  })
})

describe('AuthCard', () => {
  it('stacks the sign-in options above the fine print', () => {
    render(
      <AuthCard
        footer={<AuthLegalNotice appName="Acme" termsHref="/termos" privacyHref="/privacidade" />}
      >
        <SocialButton icon={<span />}>Continuar com Google</SocialButton>
        <Divider>ou</Divider>
      </AuthCard>,
    )
    const button = screen.getByRole('button', { name: 'Continuar com Google' })
    const notice = screen.getByText(/Ao continuar/)
    expect(button.compareDocumentPosition(notice) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('has no accessibility violations', async () => {
    const { container } = render(
      <AuthPanel title="Entre na sua conta" description="Curto." descriptionWide="Longo.">
        <AuthCard
          footer={<AuthLegalNotice appName="Acme" termsHref="/termos" privacyHref="/privacidade" />}
        >
          <SocialButton icon={<span />}>Continuar com Google</SocialButton>
        </AuthCard>
      </AuthPanel>,
    )
    await expectNoA11yViolations(container)
  })
})

describe('AuthLegalNotice', () => {
  it('links the terms and the privacy policy and names the product', () => {
    render(<AuthLegalNotice appName="Acme" termsHref="/termos" privacyHref="/privacidade" />)
    expect(screen.getByRole('link', { name: 'Termos de Uso' })).toHaveAttribute('href', '/termos')
    expect(screen.getByRole('link', { name: 'Política de Privacidade' })).toHaveAttribute(
      'href',
      '/privacidade',
    )
    expect(screen.getByText(/do Acme\.$/)).toBeInTheDocument()
  })

  it('renders each link through the app router when given', () => {
    render(
      <AuthLegalNotice
        appName="Acme"
        termsHref="/termos"
        privacyHref="/privacidade"
        renderLink={({ href, className, children }) => (
          <a href={href} className={className} data-router="next">
            {children}
          </a>
        )}
      />,
    )
    for (const link of screen.getAllByRole('link')) {
      expect(link).toHaveAttribute('data-router', 'next')
      expect(link).toHaveClass('underline')
    }
  })
})
