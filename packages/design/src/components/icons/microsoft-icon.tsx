import { BrandIcon, type BrandIconProps } from './brand-icon'

/**
 * Four-square Microsoft logo for "Continue with Microsoft" buttons, sized by
 * the caller. Decorative unless a `title` is given.
 */
function MicrosoftIcon(props: BrandIconProps) {
  return (
    <BrandIcon data-slot="microsoft-icon" viewBox="0 0 21 21" {...props}>
      <path fill="#F25022" d="M1 1h9v9H1z" />
      <path fill="#7FBA00" d="M11 1h9v9h-9z" />
      <path fill="#00A4EF" d="M1 11h9v9H1z" />
      <path fill="#FFB900" d="M11 11h9v9h-9z" />
    </BrandIcon>
  )
}

export { MicrosoftIcon }
