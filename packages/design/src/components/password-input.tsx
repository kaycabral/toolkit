'use client'

import { Eye, EyeOff } from 'lucide-react'
import * as React from 'react'

import { cn } from '../lib/cn'
import { Input } from './input'

type PasswordInputProps = Omit<React.ComponentProps<'input'>, 'type'> & {
  /** Classes of the wrapper (width, margins); `className` goes to the input. */
  containerClassName?: string
  showLabel?: string
  hideLabel?: string
}

/**
 * A password field with an eye button that reveals what was typed, so the
 * person can check it. Only the input's `type` toggles: the value, caret,
 * autofill and form submission stay with the same `<input>`. The toggle keeps
 * focus in the field when pressed with a pointer.
 */
function PasswordInput({
  className,
  containerClassName,
  showLabel = 'Mostrar senha',
  hideLabel = 'Ocultar senha',
  disabled,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = React.useState(false)
  return (
    <div data-slot="password-input" className={cn('relative w-full', containerClassName)}>
      <Input
        type={visible ? 'text' : 'password'}
        disabled={disabled}
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        className={cn('pr-9', className)}
        {...props}
      />
      <button
        type="button"
        data-slot="password-input-toggle"
        aria-label={visible ? hideLabel : showLabel}
        aria-pressed={visible}
        disabled={disabled}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setVisible((v) => !v)}
        className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 absolute inset-y-0 right-0 flex w-8 items-center justify-center rounded-r-lg outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4"
      >
        {visible ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
      </button>
    </div>
  )
}

export { PasswordInput, type PasswordInputProps }
