'use client'

import { useCallback, useRef, useState } from 'react'
import { getSupabaseBrowserClient } from './client'
import { safeNextPath } from './safe-next'

/** OAuth providers with a ready-made hook. `azure` is Microsoft (Entra ID / personal accounts). */
export type OAuthProvider = 'google' | 'azure'

/** Options shared by every sign-in hook. */
export type UseGoogleSignInOptions = {
  /** Same-origin path to land on after sign-in; anything else falls back to `/`. */
  next: string
  /** Path of the OAuth callback route. Defaults to `/auth/callback`. */
  callbackPath?: string
  /**
   * Called when sign-in cannot start: Supabase is not configured, or
   * `signInWithOAuth` returned an error.
   */
  onError?: (error: Error) => void
}

/** Options for {@link useMicrosoftSignIn}. */
export type UseMicrosoftSignInOptions = UseGoogleSignInOptions

/** Options for {@link useOAuthSignIn}. */
export type UseOAuthSignInOptions = UseGoogleSignInOptions & { provider: OAuthProvider }

/** State returned by the sign-in hooks. */
export type OAuthSignIn = {
  /** Starts the redirect to the provider. Repeated calls while pending are ignored. */
  signIn: () => Promise<void>
  /** `true` from the first call until an error (on success the page navigates away). */
  pending: boolean
}

/** State returned by {@link useGoogleSignIn}. */
export type GoogleSignIn = OAuthSignIn

const PROVIDER_OPTIONS: Record<
  OAuthProvider,
  { scopes?: string; queryParams: Record<string, string> }
> = {
  google: { queryParams: { prompt: 'select_account' } },
  // Azure only returns the e-mail claim when the `email` scope is requested.
  azure: { scopes: 'email', queryParams: { prompt: 'select_account' } },
}

/**
 * OAuth sign-in through Supabase Auth (PKCE). Redirects the page to the
 * provider with `prompt=select_account`, back through `callbackPath?next=…`.
 */
export function useOAuthSignIn(options: UseOAuthSignInOptions): OAuthSignIn {
  const { provider, next, callbackPath = '/auth/callback', onError } = options
  const [pending, setPending] = useState(false)
  const started = useRef(false)

  const signIn = useCallback(async () => {
    if (started.current) return
    const supabase = getSupabaseBrowserClient()
    if (!supabase) {
      onError?.(new Error('Supabase is not configured'))
      return
    }
    started.current = true
    setPending(true)
    const callback = new URL(callbackPath, window.location.origin)
    callback.searchParams.set('next', safeNextPath(next, '/'))
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: callback.toString(), ...PROVIDER_OPTIONS[provider] },
    })
    if (error) {
      started.current = false
      setPending(false)
      onError?.(error)
    }
  }, [provider, next, callbackPath, onError])

  return { signIn, pending }
}

/** Google sign-in. See {@link useOAuthSignIn}. */
export function useGoogleSignIn(options: UseGoogleSignInOptions): GoogleSignIn {
  return useOAuthSignIn({ ...options, provider: 'google' })
}

/**
 * Microsoft sign-in (Supabase `azure` provider, `email` scope). See
 * {@link useOAuthSignIn}.
 */
export function useMicrosoftSignIn(options: UseMicrosoftSignInOptions): OAuthSignIn {
  return useOAuthSignIn({ ...options, provider: 'azure' })
}
