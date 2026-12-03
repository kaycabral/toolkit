'use client'

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

/** Chromium's non-standard install event (Chrome, Edge, Samsung Internet). */
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/**
 * How the app can be installed here:
 * - `native`: the browser fired `beforeinstallprompt`, `install()` opens its dialog.
 * - `ios`: Safari/any iOS browser, only via Share → Add to Home Screen.
 * - `macos-safari`: Safari 17+ on macOS, only via File → Add to Dock.
 * - `null`: already installed, or this browser can't install the app.
 */
type InstallMethod = 'native' | 'ios' | 'macos-safari' | null

// Module-level store: the event can fire before any component mounts, so it
// is captured once on import and shared by every hook instance.
let deferred: BeforeInstallPromptEvent | null = null
let installedNow = false
const listeners = new Set<() => void>()
function isInstallPromptEvent(event: Event): event is BeforeInstallPromptEvent {
  return 'prompt' in event && 'userChoice' in event
}

const emit = () => listeners.forEach((listener) => listener())

function onBeforeInstallPrompt(event: Event) {
  if (!isInstallPromptEvent(event)) return
  event.preventDefault()
  deferred = event
  emit()
}

function onAppInstalled() {
  deferred = null
  installedNow = true
  emit()
}

// `globalThis` is the window in the browser; on the server it has no
// addEventListener and this is skipped.
globalThis.addEventListener?.('beforeinstallprompt', onBeforeInstallPrompt)
globalThis.addEventListener?.('appinstalled', onAppInstalled)

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function isStandalone() {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

function detectManualMethod(): InstallMethod {
  const ua = navigator.userAgent
  const isIOS =
    /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  if (isIOS) return 'ios'
  const safariVersion = /Version\/(\d+)[\d.]*.*Safari/.exec(ua)
  const isPlainSafari = /Macintosh/.test(ua) && !/Chrome|Chromium|Edg|Firefox|OPR/.test(ua)
  if (isPlainSafari && safariVersion && Number(safariVersion[1]) >= 17) return 'macos-safari'
  return null
}

type InstallPromptState = {
  installed: boolean
  method: InstallMethod
  /** Opens the native dialog (`native` only). Resolves `true` when accepted. */
  install: () => Promise<boolean>
}

/**
 * Whether and how the PWA can be installed in this browser. Renders `null`
 * method on the server and before mount, so it never mismatches hydration.
 */
function useInstallPrompt(): InstallPromptState {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const event = useSyncExternalStore(
    subscribe,
    () => deferred,
    () => null,
  )
  const justInstalled = useSyncExternalStore(
    subscribe,
    () => installedNow,
    () => false,
  )

  const install = useCallback(async () => {
    if (!deferred) return false
    const current = deferred
    await current.prompt()
    const { outcome } = await current.userChoice
    // A prompt event can only be used once.
    deferred = null
    emit()
    return outcome === 'accepted'
  }, [])

  if (!mounted) return { installed: false, method: null, install }
  const installed = justInstalled || isStandalone()
  if (installed) return { installed, method: null, install }
  return { installed, method: event ? 'native' : detectManualMethod(), install }
}

/** Test-only: resets the captured prompt between tests. */
function resetInstallPromptForTests() {
  deferred = null
  installedNow = false
  emit()
}

export {
  resetInstallPromptForTests,
  useInstallPrompt,
  type BeforeInstallPromptEvent,
  type InstallMethod,
  type InstallPromptState,
}
