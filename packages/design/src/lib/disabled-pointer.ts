import type * as React from 'react'

/**
 * The browser still fires `pointerdown` on a button inside
 * `<fieldset disabled>` (only the click is held back), and Radix opens selects
 * and menus on it with a mouse. Its own `disabled` prop knows nothing of the
 * fieldset, so the event is cancelled here, which Radix respects.
 */
export function ignoreWhenDisabled<E extends HTMLElement>(
  handler?: React.PointerEventHandler<E>,
): React.PointerEventHandler<E> {
  return (event) => {
    if (event.currentTarget.matches(':disabled')) event.preventDefault()
    else handler?.(event)
  }
}
