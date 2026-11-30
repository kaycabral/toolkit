/*
 * The phone chrome's shared looks (Claude iOS app), so every bar and round
 * button on phones — the app bar, the settings sheet's bar — is the same.
 */

/**
 * A bar floating over its scroller, translucent: the content blurs beneath it
 * as it scrolls. Position it (`absolute inset-x-0 top-0`) and give the
 * scroller a top padding of the bar's height.
 */
export const MOBILE_BAR =
  'bg-background/70 supports-[backdrop-filter]:bg-background/55 z-30 backdrop-blur-xl backdrop-saturate-150'

/** Height of the bar's row (4rem); pair with `MOBILE_BAR_OFFSET` on the scroller. */
export const MOBILE_BAR_ROW = 'h-16'

/** Round, softly filled icon button of the phone chrome. */
export const MOBILE_ROUND_BUTTON =
  'bg-muted/80 text-foreground border-border/60 hover:bg-muted active:bg-muted focus-visible:ring-ring/50 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border shadow-sm backdrop-blur outline-none focus-visible:ring-3 [&_svg]:size-5'
