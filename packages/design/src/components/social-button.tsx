import type * as React from 'react'

import { cn } from '../lib/cn'
import { Button } from './button'

type SocialButtonProps = Omit<React.ComponentProps<typeof Button>, 'variant' | 'size'> & {
  /** Provider mark, e.g. `<GoogleIcon />`. */
  icon: React.ReactNode
}

/**
 * Login provider button, as on Claude's sign-in: full-width outline pill with
 * the provider's mark and the label ("Continuar com Google").
 */
function SocialButton({ icon, className, children, ...props }: SocialButtonProps) {
  return (
    <Button
      data-slot="social-button"
      variant="outline"
      size="lg"
      className={cn('h-11 w-full gap-2.5 rounded-lg text-body [&_svg]:size-5', className)}
      {...props}
    >
      <span aria-hidden className="flex">
        {icon}
      </span>
      {children}
    </Button>
  )
}

export { SocialButton, type SocialButtonProps }
