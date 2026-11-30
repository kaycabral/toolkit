import * as React from 'react'

const MOBILE_BREAKPOINT = 768

/**
 * Phone or not, and `undefined` until the browser says (server render and
 * hydration) — so chrome can render both layouts gated by CSS meanwhile,
 * instead of flashing the desktop one on phones.
 */
export function useMobileState(): boolean | undefined {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)
  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    mql.addEventListener('change', onChange)
    onChange()
    return () => mql.removeEventListener('change', onChange)
  }, [])
  return isMobile
}

/** Phone or not; `false` until the browser says (see `useMobileState`). */
export function useIsMobile() {
  return useMobileState() === true
}
