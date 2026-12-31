import { cn } from './cn'

// Phones: the Claude iOS app's menu — a large rounded, translucent card,
// native-height rows (44px, 17px text) and the check on the left. Every list
// that opens over the screen (menus, selects) looks like it.
export const PHONE_CONTENT =
  'max-md:bg-popover/85 max-md:rounded-[28px] max-md:p-2 max-md:shadow-2xl max-md:backdrop-blur-xl max-md:backdrop-saturate-150'
export const PHONE_ROW =
  "max-md:min-h-11 max-md:gap-3 max-md:rounded-xl max-md:px-3 max-md:text-base max-md:[&_svg:not([class*='size-'])]:size-5"
export const PHONE_CHECK_ROW = cn(PHONE_ROW, 'max-md:pr-3 max-md:pl-10')
export const PHONE_INDICATOR = 'max-md:right-auto max-md:left-3'
export const PHONE_LABEL = 'max-md:px-3 max-md:pt-2 max-md:text-sm'
