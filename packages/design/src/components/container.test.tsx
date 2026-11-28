import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Container } from './container'

describe('Container', () => {
  it('defaults to the md width without gutter', () => {
    render(<Container>conteúdo</Container>)
    const el = screen.getByText('conteúdo')
    expect(el.tagName).toBe('DIV')
    expect(el).toHaveAttribute('data-size', 'md')
    expect(el.className).toContain('max-w-[1200px]')
    expect(el.className).not.toContain('px-6')
  })

  it.each([
    ['prose', 'max-w-[840px]'],
    ['sm', 'max-w-[1120px]'],
    ['lg', 'max-w-[1280px]'],
    ['xl', 'max-w-[1600px]'],
  ] as const)('maps size %s to %s', (size, cls) => {
    render(<Container size={size}>x</Container>)
    expect(screen.getByText('x').className).toContain(cls)
  })

  it('applies the responsive gutter and merges className', () => {
    render(
      <Container gutter="md" className="py-4">
        x
      </Container>,
    )
    const el = screen.getByText('x')
    expect(el.className).toContain('lg:px-14')
    expect(el.className).toContain('py-4')
  })

  it('renders its child when asChild', () => {
    render(
      <Container asChild size="xl">
        <main>principal</main>
      </Container>,
    )
    const el = screen.getByRole('main')
    expect(el).toHaveAttribute('data-slot', 'container')
    expect(el.className).toContain('max-w-[1600px]')
  })
})
