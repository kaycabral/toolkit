'use client'

import { useEffect } from 'react'
import { toast } from 'sonner'

import { cssVars } from '../lib/css-vars'

const CHECK_EVERY_MS = 5 * 60_000
const TOAST_ID = 'new-version'

/** Blue, unlike every other toast: it is about the app, not about what the user just did. */
const INTERACTIVE_STYLE = cssVars({
  '--normal-bg': 'var(--interactive)',
  '--normal-border': 'var(--interactive)',
  '--normal-text': 'var(--interactive-foreground)',
})

export type NewVersionNoticeProps = {
  /**
   * The build running in this page, inlined at build time (e.g.
   * `process.env.NEXT_PUBLIC_COMMIT_SHA`). Empty or `'unknown'` turns the check off.
   */
  version: string | null | undefined
  /** Route answering `{ version }` with the build being served (`versionRoute` of `@cbrl/next/server`). */
  endpoint?: string
  title?: string
  description?: string
  actionLabel?: string
}

async function servedVersion(endpoint: string): Promise<unknown> {
  try {
    const response = await fetch(endpoint, { cache: 'no-store' })
    if (!response.ok) return null
    const body: unknown = await response.json()
    return typeof body === 'object' && body !== null && 'version' in body ? body.version : null
  } catch {
    // Offline or mid-deploy: the next check tells.
    return null
  }
}

/**
 * Tells the user that a newer build was deployed while the page was open, with
 * a button that reloads it. Checks when the page gets focus, comes back to the
 * front or from the back-forward cache, and every 5 minutes; never while
 * hidden. The toast stays until acted on, but can be swiped away, and then
 * keeps quiet for 5 minutes. Renders nothing; needs the `Toaster`.
 */
export function NewVersionNotice({
  version,
  endpoint = '/api/version',
  title = 'Nova versão disponível',
  description = 'Atualize para usar as últimas melhorias.',
  actionLabel = 'Atualizar',
}: NewVersionNoticeProps) {
  useEffect(() => {
    if (!version || version === 'unknown') return
    let active = true
    let checking = false
    let showing = false
    let quietUntil = 0

    const check = async () => {
      if (checking || showing || Date.now() < quietUntil) return
      if (document.visibilityState !== 'visible') return
      checking = true
      const served = await servedVersion(endpoint)
      checking = false
      if (!active || typeof served !== 'string' || served === '' || served === version) return
      showing = true
      toast(title, {
        id: TOAST_ID,
        description,
        duration: Infinity,
        style: INTERACTIVE_STYLE,
        action: { label: actionLabel, onClick: () => window.location.reload() },
        onDismiss: () => {
          showing = false
          quietUntil = Date.now() + CHECK_EVERY_MS
        },
      })
    }

    const onWake = () => void check()
    const timer = window.setInterval(onWake, CHECK_EVERY_MS)
    document.addEventListener('visibilitychange', onWake)
    window.addEventListener('focus', onWake)
    window.addEventListener('pageshow', onWake)
    return () => {
      active = false
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onWake)
      window.removeEventListener('focus', onWake)
      window.removeEventListener('pageshow', onWake)
    }
  }, [version, endpoint, title, description, actionLabel])

  return null
}
