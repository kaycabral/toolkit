import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { PullToRefresh } from './pull-to-refresh'

function setup(props: Partial<React.ComponentProps<typeof PullToRefresh>> = {}) {
  const onRefresh = vi.fn(() => Promise.resolve())
  render(
    <div style={{ overflowY: 'auto' }}>
      <PullToRefresh onRefresh={onRefresh} {...props}>
        <p>Conteúdo</p>
      </PullToRefresh>
    </div>,
  )
  const target = screen.getByText('Conteúdo')
  return { onRefresh, target }
}

function touchPull(target: Element, distance: number) {
  fireEvent.touchStart(target, { touches: [{ clientY: 0 }] })
  fireEvent.touchMove(target, { touches: [{ clientY: distance / 2 }] })
  fireEvent.touchMove(target, { touches: [{ clientY: distance }] })
  fireEvent.touchEnd(target, { touches: [] })
}

describe('PullToRefresh', () => {
  it('renders children', () => {
    setup()
    expect(screen.getByText('Conteúdo')).toBeInTheDocument()
  })

  it('calls onRefresh and announces status when pulled past the threshold', async () => {
    let resolve!: () => void
    const onRefresh = vi.fn(() => new Promise<void>((r) => (resolve = r)))
    const { target } = setup({ onRefresh })
    touchPull(target, 200)
    expect(onRefresh).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status')).toHaveTextContent('Atualizando…')
    resolve()
    await waitFor(() => expect(screen.getByRole('status')).not.toHaveTextContent('Atualizando…'))
  })

  it('does not refresh below the threshold', () => {
    const { onRefresh, target } = setup()
    touchPull(target, 60)
    expect(onRefresh).not.toHaveBeenCalled()
  })

  it('ignores mouse drags', () => {
    const { onRefresh, target } = setup()
    fireEvent.mouseDown(target, { clientY: 0 })
    fireEvent.mouseMove(target, { clientY: 300 })
    fireEvent.mouseUp(target, { clientY: 300 })
    fireEvent.pointerDown(target, { pointerType: 'mouse', clientY: 0 })
    fireEvent.pointerMove(target, { pointerType: 'mouse', clientY: 300 })
    fireEvent.pointerUp(target, { pointerType: 'mouse', clientY: 300 })
    expect(onRefresh).not.toHaveBeenCalled()
  })

  it('does nothing when disabled', () => {
    const { onRefresh, target } = setup({ disabled: true })
    touchPull(target, 200)
    expect(onRefresh).not.toHaveBeenCalled()
  })

  it('ignores upward drags, extra fingers and stray touch ends', () => {
    const { onRefresh, target } = setup()
    fireEvent.touchEnd(target, { touches: [] })
    fireEvent.touchStart(target, { touches: [{ clientY: 0 }, { clientY: 10 }] })
    fireEvent.touchMove(target, { touches: [{ clientY: 200 }] })
    touchPull(target, -200)
    expect(onRefresh).not.toHaveBeenCalled()
  })

  it('waits for the scroll container to reach the top', () => {
    const onRefresh = vi.fn(() => Promise.resolve())
    const scroller = document.createElement('div')
    scroller.scrollTop = 0
    Object.defineProperty(scroller, 'scrollTop', { value: 40 })
    render(
      <PullToRefresh onRefresh={onRefresh} scrollRef={{ current: scroller }}>
        <p>Conteúdo</p>
      </PullToRefresh>,
    )
    touchPull(screen.getByText('Conteúdo'), 200)
    expect(onRefresh).not.toHaveBeenCalled()
  })

  it('falls back to the document, survives rejections and blocks pulls while refreshing', async () => {
    let reject!: () => void
    const onRefresh = vi.fn(() => new Promise<void>((_, r) => (reject = r)))
    render(
      <PullToRefresh onRefresh={onRefresh}>
        <p>Conteúdo</p>
      </PullToRefresh>,
    )
    const target = screen.getByText('Conteúdo')
    fireEvent.touchStart(target, { touches: [{ clientY: 0 }] })
    fireEvent.touchMove(target, { cancelable: false, touches: [{ clientY: 30 }] })
    fireEvent.touchCancel(target, { touches: [] })
    touchPull(target, 200)
    touchPull(target, 200)
    expect(onRefresh).toHaveBeenCalledTimes(1)
    reject()
    await waitFor(() => expect(screen.getByRole('status')).not.toHaveTextContent('Atualizando…'))
  })
})
