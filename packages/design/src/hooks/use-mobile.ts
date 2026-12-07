import * as React from 'react'

/**
 * The exact complement of Tailwind's `md` (`width >= 48rem`), which the chrome's
 * CSS shows and hides layouts by. Deciding the layout in JS by any other
 * measure (`innerWidth`, `max-width: 767px`) leaves a band at the threshold —
 * fractional widths, scrollbars, zoom — where JS picks one layout and CSS shows
 * the other, and neither account entry is usable.
 */
export const MOBILE_QUERY = '(width < 48rem)'

/**
 * Phone or not, and `undefined` until the browser says (server render and
 * hydration) — so chrome can render both layouts gated by CSS meanwhile,
 * instead of flashing the desktop one on phones.
 */
export function useMobileState(): boolean | undefined {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)
  React.useEffect(() => {
    const mql = window.matchMedia(MOBILE_QUERY)
    const onChange = () => setIsMobile(mql.matches)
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
