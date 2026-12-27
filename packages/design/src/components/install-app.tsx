'use client'

import { Download, Share, SquarePlus } from 'lucide-react'
import * as React from 'react'

import { useInstallPrompt, type InstallMethod } from '../hooks/use-install-prompt'
import { cn } from '../lib/cn'
import { Banner, BannerDescription, BannerTitle } from './banner'
import { Button } from './button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './dialog'
import { DropdownMenuItem } from './dropdown-menu'

const DAY_MS = 24 * 60 * 60 * 1000

const BANNER_COPY: Record<NonNullable<InstallMethod>, string> = {
  native: 'Acesse direto da tela inicial.',
  ios: 'Adicione à Tela de Início.',
  'macos-safari': 'Adicione ao Dock.',
}

// Lets the menu item open the instructions hosted by <InstallApp>: the menu
// unmounts on select, so the dialog can't live inside it.
const instructionListeners = new Set<() => void>()
function openInstallInstructions() {
  instructionListeners.forEach((listener) => listener())
}

function readSnoozedUntil(key: string) {
  try {
    return Number(window.localStorage.getItem(key)) || 0
  } catch {
    return 0
  }
}

function writeSnoozedUntil(key: string, until: number) {
  try {
    window.localStorage.setItem(key, String(until))
  } catch {
    // Private mode / blocked storage: the banner just comes back next visit.
  }
}

type InstallAppProps = {
  /** Shown in the copy: "Instalar o {appName}". */
  appName: string
  /** localStorage key for the "Agora não" snooze. */
  storageKey?: string
  /** How long "Agora não" hides the banner. */
  snoozeDays?: number
  /** Wait before showing, so it doesn't compete with the first paint. */
  delayMs?: number
}

/**
 * Install nudge for a PWA, mounted once in the signed-in shell. Shows a
 * floating banner when the app isn't installed yet: one-tap install where the
 * browser supports it (Chrome, Edge, Android), step-by-step instructions on
 * iOS and Safari for macOS. "Agora não" hides it for `snoozeDays`. Also hosts
 * the instructions opened by `InstallAppMenuItem`.
 */
function InstallApp({
  appName,
  storageKey = 'cbrl:install-app:snoozed-until',
  snoozeDays = 30,
  delayMs = 1500,
}: InstallAppProps) {
  const { method, install } = useInstallPrompt()
  const [ready, setReady] = React.useState(false)
  const [snoozed, setSnoozed] = React.useState(true)
  const [instructionsOpen, setInstructionsOpen] = React.useState(false)

  React.useEffect(() => {
    setSnoozed(readSnoozedUntil(storageKey) > Date.now())
    const timer = window.setTimeout(() => setReady(true), delayMs)
    return () => window.clearTimeout(timer)
  }, [storageKey, delayMs])

  React.useEffect(() => {
    const open = () => setInstructionsOpen(true)
    instructionListeners.add(open)
    return () => {
      instructionListeners.delete(open)
    }
  }, [])

  const snooze = () => {
    writeSnoozedUntil(storageKey, Date.now() + snoozeDays * DAY_MS)
    setSnoozed(true)
  }

  const onInstall = async () => {
    if (method === 'native') {
      const accepted = await install()
      if (!accepted) snooze()
      return
    }
    setInstructionsOpen(true)
  }

  const showBanner = ready && !snoozed && method !== null

  return (
    <>
      {showBanner ? (
        <div
          data-slot="install-app"
          className={cn(
            'animate-in fade-in slide-in-from-bottom-4 fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom,0px)+1rem)] z-50 sm:right-4 sm:left-auto sm:w-96',
            // Phones: above the page's floating create action (44px + 12px), never over it.
            'max-md:in-[body:has([data-slot=floating-action-slot]>*)]:bottom-[calc(env(safe-area-inset-bottom,0px)+4.5rem)]',
          )}
        >
          <Banner
            role="region"
            aria-label={`Instalar o ${appName}`}
            className="shadow-lg"
            onDismiss={snooze}
            dismissLabel="Agora não"
            action={
              <Button size="sm" onClick={() => void onInstall()}>
                {method === 'native' ? 'Instalar' : 'Como instalar'}
              </Button>
            }
          >
            <Download aria-hidden="true" />
            <BannerTitle>Instalar o {appName}</BannerTitle>
            <BannerDescription>{BANNER_COPY[method]}</BannerDescription>
          </Banner>
        </div>
      ) : null}
      <InstallAppInstructionsDialog
        appName={appName}
        method={method}
        open={instructionsOpen}
        onOpenChange={setInstructionsOpen}
      />
    </>
  )
}

const STEPS: Record<'ios' | 'macos-safari', { icon?: React.ReactNode; text: React.ReactNode }[]> = {
  ios: [
    {
      icon: <Share aria-hidden="true" />,
      text: (
        <>
          Toque em <strong>Compartilhar</strong> na barra do navegador.
        </>
      ),
    },
    {
      icon: <SquarePlus aria-hidden="true" />,
      text: (
        <>
          Escolha <strong>Adicionar à Tela de Início</strong>.
        </>
      ),
    },
    {
      text: (
        <>
          Toque em <strong>Adicionar</strong>.
        </>
      ),
    },
  ],
  'macos-safari': [
    {
      icon: <Share aria-hidden="true" />,
      text: (
        <>
          Clique em <strong>Compartilhar</strong> na barra do Safari (ou no menu{' '}
          <strong>Arquivo</strong>).
        </>
      ),
    },
    {
      icon: <SquarePlus aria-hidden="true" />,
      text: (
        <>
          Escolha <strong>Adicionar ao Dock</strong>.
        </>
      ),
    },
    {
      text: (
        <>
          Clique em <strong>Adicionar</strong>.
        </>
      ),
    },
  ],
}

function InstallAppInstructionsDialog({
  appName,
  method,
  open,
  onOpenChange,
}: {
  appName: string
  method: InstallMethod
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const steps = method === 'ios' || method === 'macos-safari' ? STEPS[method] : null
  return (
    <Dialog open={open && steps !== null} onOpenChange={onOpenChange}>
      <DialogContent data-slot="install-app-instructions" className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Instalar o {appName}</DialogTitle>
          <DialogDescription>
            {method === 'ios' ? 'Leva poucos segundos no Safari:' : 'Leva poucos segundos:'}
          </DialogDescription>
        </DialogHeader>
        <ol className="text-body flex flex-col gap-3">
          {steps?.map((step, index) => (
            <li key={index} className="flex items-center gap-3">
              <span className="bg-muted text-muted-foreground flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-medium">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1">{step.text}</span>
              {step.icon ? (
                <span className="text-muted-foreground [&_svg]:size-5">{step.icon}</span>
              ) : null}
            </li>
          ))}
        </ol>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Entendi</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/**
 * "Instalar app" entry for the account menu. Renders nothing when the app is
 * installed or can't be installed here. Needs `<InstallApp>` mounted, which
 * hosts the iOS/Safari instructions.
 */
function InstallAppMenuItem({ label = 'Instalar app' }: { label?: React.ReactNode }) {
  const { method, install } = useInstallPrompt()
  if (method === null) return null
  return (
    <DropdownMenuItem
      onSelect={() => {
        if (method === 'native') void install()
        else openInstallInstructions()
      }}
    >
      <Download aria-hidden="true" />
      {label}
    </DropdownMenuItem>
  )
}

export { InstallApp, InstallAppMenuItem, openInstallInstructions, type InstallAppProps }
