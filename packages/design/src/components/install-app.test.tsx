import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { resetInstallPromptForTests } from '../hooks/use-install-prompt'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from './dropdown-menu'
import { InstallApp, InstallAppMenuItem } from './install-app'

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
const MAC_SAFARI =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15'
const CHROME =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36'

function setUA(ua: string) {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(ua)
}

function setStandalone(standalone: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation((query: string) => ({
      matches: standalone && query.includes('standalone'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      onchange: null,
      dispatchEvent: vi.fn(),
    })),
  )
}

function fireInstallPrompt(outcome: 'accepted' | 'dismissed') {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt: vi.fn().mockResolvedValue(undefined),
    userChoice: Promise.resolve({ outcome }),
  })
  act(() => {
    window.dispatchEvent(event)
  })
  return event
}

// Lets the mount effects and the 0ms show delay run.
const settle = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 10)))

const banner = () => screen.queryByRole('region', { name: 'Instalar o Oilio' })

beforeEach(() => {
  localStorage.clear()
  setStandalone(false)
  setUA(CHROME)
})

afterEach(() => {
  act(() => resetInstallPromptForTests())
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('InstallApp', () => {
  it('stays hidden when the browser cannot install', async () => {
    render(<InstallApp appName="Oilio" delayMs={0} />)
    await settle()
    expect(banner()).toBeNull()
  })

  it('opens the native prompt on "Instalar"', async () => {
    render(<InstallApp appName="Oilio" delayMs={0} />)
    const event = fireInstallPrompt('accepted')
    expect(event.defaultPrevented).toBe(true)
    await userEvent.click(await screen.findByRole('button', { name: 'Instalar' }))
    expect(event.prompt).toHaveBeenCalled()
  })

  it('snoozes when the native prompt is dismissed', async () => {
    render(<InstallApp appName="Oilio" delayMs={0} />)
    fireInstallPrompt('dismissed')
    await userEvent.click(await screen.findByRole('button', { name: 'Instalar' }))
    expect(banner()).toBeNull()
    expect(localStorage.getItem('cbrl:install-app:snoozed-until')).not.toBeNull()
  })

  it('hides when already installed', async () => {
    setStandalone(true)
    render(<InstallApp appName="Oilio" delayMs={0} />)
    fireInstallPrompt('accepted')
    await settle()
    expect(banner()).toBeNull()
  })

  it('"Agora não" snoozes it for 30 days', async () => {
    const now = 1_000_000
    vi.spyOn(Date, 'now').mockReturnValue(now)
    const { unmount } = render(<InstallApp appName="Oilio" delayMs={0} />)
    fireInstallPrompt('accepted')
    await userEvent.click(await screen.findByRole('button', { name: 'Agora não' }))
    expect(banner()).toBeNull()
    expect(Number(localStorage.getItem('cbrl:install-app:snoozed-until'))).toBe(
      now + 30 * 86_400_000,
    )
    unmount()
    render(<InstallApp appName="Oilio" delayMs={0} />)
    await settle()
    expect(banner()).toBeNull()
  })

  it('shows Add to Home Screen steps on iOS', async () => {
    setUA(IPHONE)
    render(<InstallApp appName="Oilio" delayMs={0} />)
    await userEvent.click(await screen.findByRole('button', { name: 'Como instalar' }))
    expect(await screen.findByRole('dialog', { name: 'Instalar o Oilio' })).toBeInTheDocument()
    expect(screen.getByText('Adicionar à Tela de Início')).toBeInTheDocument()
  })

  it('shows Add to Dock steps on Safari for macOS', async () => {
    setUA(MAC_SAFARI)
    render(<InstallApp appName="Oilio" delayMs={0} />)
    await userEvent.click(await screen.findByRole('button', { name: 'Como instalar' }))
    expect(await screen.findByText('Adicionar ao Dock')).toBeInTheDocument()
  })
})

describe('InstallAppMenuItem', () => {
  it('renders nothing when the browser cannot install', async () => {
    render(
      <DropdownMenu open>
        <DropdownMenuTrigger>Conta</DropdownMenuTrigger>
        <DropdownMenuContent>
          <InstallAppMenuItem />
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    await settle()
    expect(screen.queryByRole('menuitem', { name: 'Instalar app' })).toBeNull()
  })

  it('opens the iOS steps hosted by InstallApp, even while snoozed', async () => {
    setUA(IPHONE)
    localStorage.setItem('cbrl:install-app:snoozed-until', String(Date.now() + 1e9))
    render(
      <>
        <InstallApp appName="Oilio" delayMs={0} />
        <DropdownMenu open>
          <DropdownMenuTrigger>Conta</DropdownMenuTrigger>
          <DropdownMenuContent>
            <InstallAppMenuItem />
          </DropdownMenuContent>
        </DropdownMenu>
      </>,
    )
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Instalar app' }))
    expect(await screen.findByRole('dialog', { name: 'Instalar o Oilio' })).toBeInTheDocument()
  })
})

describe('install edge cases', () => {
  it('menu item opens the native prompt', async () => {
    render(
      <DropdownMenu open>
        <DropdownMenuTrigger>Conta</DropdownMenuTrigger>
        <DropdownMenuContent>
          <InstallAppMenuItem />
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    const event = fireInstallPrompt('accepted')
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Instalar app' }))
    expect(event.prompt).toHaveBeenCalled()
  })

  it('hides after "Agora não" even when storage is blocked', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    render(<InstallApp appName="Oilio" delayMs={0} />)
    fireInstallPrompt('accepted')
    await userEvent.click(await screen.findByRole('button', { name: 'Agora não' }))
    expect(banner()).toBeNull()
  })

  it('treats unreadable storage as not snoozed', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    render(<InstallApp appName="Oilio" delayMs={0} />)
    fireInstallPrompt('accepted')
    expect(await screen.findByRole('button', { name: 'Instalar' })).toBeInTheDocument()
  })

  it('closes the instructions on "Entendi"', async () => {
    setUA(IPHONE)
    render(<InstallApp appName="Oilio" delayMs={0} />)
    await userEvent.click(await screen.findByRole('button', { name: 'Como instalar' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Entendi' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('renders nothing on the server', () => {
    expect(
      renderToString(
        <>
          <InstallApp appName="Oilio" delayMs={0} />
          <DropdownMenu open>
            <DropdownMenuTrigger>Conta</DropdownMenuTrigger>
            <DropdownMenuContent>
              <InstallAppMenuItem />
            </DropdownMenuContent>
          </DropdownMenu>
        </>,
      ),
    ).not.toContain('Instalar')
  })

  it('ignores a beforeinstallprompt without the Chromium API', async () => {
    render(<InstallApp appName="Oilio" delayMs={0} />)
    act(() => {
      window.dispatchEvent(new Event('beforeinstallprompt'))
    })
    await settle()
    expect(banner()).toBeNull()
  })

  it('hides once the browser reports the app installed', async () => {
    render(<InstallApp appName="Oilio" delayMs={0} />)
    fireInstallPrompt('accepted')
    await screen.findByRole('button', { name: 'Instalar' })
    act(() => {
      window.dispatchEvent(new Event('appinstalled'))
    })
    expect(banner()).toBeNull()
  })
})
