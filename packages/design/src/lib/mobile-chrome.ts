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

/** `MOBILE_BAR` on a phone sheet (settings, create dialogs): the sheet's tone. */
export const MOBILE_SHEET_BAR =
  'bg-sheet/70 supports-[backdrop-filter]:bg-sheet/55 z-30 backdrop-blur-xl backdrop-saturate-150'

/**
 * Height of the bar's row: 3.5rem (56px), the Claude app's — the 44px round
 * buttons with a 6px breath above and below. Scrollers under the bar pad
 * their top by the same 3.5rem.
 */
export const MOBILE_BAR_ROW = 'h-14'

/**
 * The app bar's row, measured on the Claude app: the 44px round buttons start
 * right at the top safe-area edge and the bar ends 10px under them — 54px in
 * all; the shell's scroller pads its top by the same 3.375rem.
 */
export const MOBILE_APP_BAR_ROW = 'h-11 mb-2.5'

/** Round, softly filled icon button of the phone chrome. */
export const MOBILE_ROUND_BUTTON =
  'bg-muted/80 text-foreground border-border/60 hover:bg-muted active:bg-muted focus-visible:ring-ring/50 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border shadow-sm backdrop-blur outline-none focus-visible:ring-3 [&_svg]:size-5'

/**
 * A phone sheet (settings, create dialogs) as a `DialogContent` class: full
 * screen under the status bar, rounded on top, in the sheet's tone. Only its
 * keyframes move it (`transition-none`): the dialog first renders with the
 * desktop's centred box, and `duration-*` alone would transition that box into
 * the sheet's, which then came in diagonally instead of rising.
 */
export const MOBILE_SHEET_CONTENT =
  'bg-sheet transition-none data-open:slide-in-from-bottom data-closed:slide-out-to-bottom data-open:duration-500 data-closed:duration-350 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:data-open:slide-in-from-bottom-0 motion-reduce:data-closed:slide-out-to-bottom-0 top-[calc(env(safe-area-inset-top,0px)+0.5rem)] bottom-0 left-0 flex h-auto max-h-none w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-t-sheet rounded-b-none p-0 data-open:zoom-in-100 data-closed:zoom-out-100 sm:max-w-none'

/**
 * The app bar's action group (Claude iOS): the page's actions share ONE pill
 * (search + filter, search + "…"); a lone action is a plain round button.
 * Its buttons drop their own fill (`MOBILE_PILL_BUTTON`).
 */
export const MOBILE_ACTION_PILL =
  'bg-muted/80 border-border/60 flex h-11 items-center rounded-full border p-px shadow-sm backdrop-blur empty:hidden'

/** A round button sitting inside `MOBILE_ACTION_PILL`: no fill, border or shadow of its own. */
export const MOBILE_PILL_BUTTON =
  'in-data-[slot=app-bar-actions]:size-[2.625rem] in-data-[slot=app-bar-actions]:border-0 in-data-[slot=app-bar-actions]:bg-transparent in-data-[slot=app-bar-actions]:shadow-none in-data-[slot=app-bar-actions]:backdrop-blur-none in-data-[slot=app-bar-actions]:hover:bg-foreground/5 in-data-[slot=app-bar-actions]:active:bg-foreground/10'
