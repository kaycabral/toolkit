'use client'

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { Toaster as Sonner, type ToasterProps } from 'sonner'

import { cssVars } from '../lib/css-vars'
import { toasterTheme } from '../lib/toaster-theme'

/** Keeps toasts clear of the notch, home indicator and rounded corners on phones (needs `viewport-fit=cover`). */
export const TOASTER_MOBILE_OFFSET = {
  top: 'calc(env(safe-area-inset-top) + 16px)',
  right: 'calc(env(safe-area-inset-right) + 16px)',
  bottom: 'calc(env(safe-area-inset-bottom) + 16px)',
  left: 'calc(env(safe-area-inset-left) + 16px)',
}

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = 'system' } = useTheme()

  return (
    <Sonner
      theme={toasterTheme(theme)}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={cssVars({
        '--normal-bg': 'var(--popover)',
        '--normal-text': 'var(--popover-foreground)',
        '--normal-border': 'var(--border)',
        '--border-radius': 'var(--radius)',
      })}
      mobileOffset={TOASTER_MOBILE_OFFSET}
      toastOptions={{
        classNames: {
          // An open modal sets `pointer-events: none` on <body> and the toaster inherits it, so a tap on a toast (and its action) fell through to the modal overlay. Sonner's own `[data-visible=false]` rule still wins while a toast leaves.
          toast: 'cn-toast pointer-events-auto',
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
