import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { NewVersionNotice } from './new-version-notice'
import { Toaster } from './sonner'

const TITLE = 'Nova versão disponível'
const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>()
const serve = (body: unknown, status = 200) =>
  fetchMock.mockImplementation(() =>
    Promise.resolve(new Response(JSON.stringify(body), { status })),
  )

function setup(version: string | null = 'a') {
  return render(
    <>
      <NewVersionNotice version={version} />
      <Toaster />
    </>,
  )
}

/** A wake-up event, with the check it starts awaited. */
const wake = (type = 'focus', target: EventTarget = window) =>
  act(async () => {
    target.dispatchEvent(new Event(type))
    await new Promise((resolve) => setTimeout(resolve, 0))
  })

beforeEach(() => vi.stubGlobal('fetch', fetchMock))
afterEach(() => {
  act(() => void toast.dismiss())
  fetchMock.mockReset()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('NewVersionNotice', () => {
  it('reloads the page from the toast', async () => {
    const reload = vi.fn()
    vi.stubGlobal('location', { ...window.location, reload })
    serve({ version: 'b' })
    setup()
    await wake()
    await userEvent.click(await screen.findByRole('button', { name: 'Atualizar' }))
    expect(reload).toHaveBeenCalledOnce()
  })

  it('offers to reload once a newer build is served, and asks no more meanwhile', async () => {
    serve({ version: 'b' })
    setup()
    expect(fetchMock).not.toHaveBeenCalled()
    await wake()
    expect(await screen.findByText(TITLE)).toBeInTheDocument()
    expect(screen.getByText('Atualize para usar as últimas melhorias.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Atualizar' })).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('/api/version', { cache: 'no-store' })
    await wake()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['pageshow', () => window],
    ['visibilitychange', () => document],
  ])('checks on %s', async (type, target) => {
    serve({ version: 'b' })
    setup()
    await wake(type, target())
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('stays quiet for a while after being dismissed', async () => {
    serve({ version: 'b' })
    setup()
    await wake()
    await screen.findByText(TITLE)
    const now = Date.now()
    act(() => void toast.dismiss())
    await waitFor(() => expect(screen.queryByText(TITLE)).not.toBeInTheDocument())
    await wake()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    vi.spyOn(Date, 'now').mockReturnValue(now + 6 * 60_000)
    await wake()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it.each([
    ['the same build', { version: 'a' }, 200],
    ['no version', { version: null }, 200],
    ['something else', 'oops', 200],
    ['an error', { version: 'b' }, 503],
  ])('shows nothing when the server answers %s', async (_, body, status) => {
    serve(body, status)
    setup()
    await wake()
    expect(fetchMock).toHaveBeenCalled()
    expect(screen.queryByText(TITLE)).not.toBeInTheDocument()
  })

  it('survives being offline and does not check while hidden', async () => {
    fetchMock.mockRejectedValue(new TypeError('offline'))
    setup()
    await wake()
    expect(screen.queryByText(TITLE)).not.toBeInTheDocument()
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
    await wake()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('is off in a build without a version, and after unmounting', async () => {
    serve({ version: 'b' })
    for (const version of [null, '', 'unknown']) setup(version).unmount()
    setup('a').unmount()
    await wake()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
