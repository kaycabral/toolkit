'use client'

import { House, SearchIcon } from 'lucide-react'
import type * as React from 'react'

import { useMobileState } from '../hooks/use-mobile'
import { useThemeRepaintKey } from '../hooks/use-theme-repaint-key'
import { cn } from '../lib/cn'
import { MOBILE_APP_BAR_ROW, MOBILE_BAR, MOBILE_ROUND_BUTTON } from '../lib/mobile-chrome'
import { isActive, type NavSection } from '../lib/nav'
import { AppBarSlot, AppBarSlotProvider } from './app-bar'
import { type AppShellMobileAccount, drawerAccount } from './app-shell-account'
import {
  type AppShellAction,
  type AppShellNavLink,
  type AppShellSearch,
  MOBILE_NAV_ROW,
  renderAction,
  ShellTopGroup,
} from './app-shell-top'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from './sidebar'
import { AppToolbar, type AppToolbarLabels, PeekSidebar, SidebarPeekProvider } from './sidebar-peek'
import { TooltipProvider } from './tooltip'

// Generic application shell: a collapsible sidebar (brand + grouped nav +
// footer) alongside a sticky top header and the page content. Centralizes the
// chrome every authenticated surface shares so each product/area only supplies
// what differs — its nav sections, brand, footer (account menu) and header
// actions. Routing stays out of the design system: the consumer renders each
// nav link via `renderNavLink`, so `next/link` (or any router) never leaks in.
// Mirrors the `List` promotion — the shape is shared; the data is injected.

export type { AppShellMobileAccount } from './app-shell-account'
export type { AppShellAction, AppShellNavLink, AppShellSearch } from './app-shell-top'

export type AppShellProps = {
  /**
   * Brand block at the top of the sidebar (product/tenant name, logo).
   * Optional: the Claude-app chrome has none — the toolbar and
   * `sidebarAction` open the sidebar.
   */
  brand?: React.ReactNode
  /** Nav sections, already filtered/resolved by the consumer (RBAC, signals…). */
  sections: NavSection[]
  /** Current pathname — drives the active nav highlight. */
  pathname: string
  /** Renders the link element wrapping an item's icon+label (keeps routing out). */
  renderNavLink: AppShellNavLink
  /** Sidebar footer — typically the account/user menu (wide trigger: avatar +
   * identity + chevron). Lives at the bottom of the sidebar on `md+`. */
  footer?: React.ReactNode
  /** Phones: compact account menu (bare avatar) at the bottom of the drawer,
   * left of the create pill, as in the Claude app. Without it the drawer falls
   * back to `footer`, so the account menu is always reachable. */
  account?: React.ReactNode
  /**
   * Phones: the Claude app's round avatar with the initials at the bottom of
   * the drawer; tapping it runs `onOpen` (open the settings) — no menu. Wins
   * over `account`/`footer` there.
   */
  mobileAccount?: AppShellMobileAccount
  /** Phones: wide drawer-footer trigger (workspace switcher); wins over `account`. */
  drawerFooter?: React.ReactNode
  /** Left of the top header, after the trigger (e.g. a context switcher). */
  headerStart?: React.ReactNode
  /** Right of the top header (e.g. notifications). */
  headerEnd?: React.ReactNode
  /**
   * Account-wide notice pinned to the top of the content (e.g. a payment due):
   * edge to edge above the scroller on tablets and desktops, right under the
   * floating header on phones. It never scrolls away. Pass a `<Banner bar>`.
   */
  notice?: React.ReactNode
  /**
   * Primary action on top of the sidebar (e.g. "Criar", "Publicar imóvel"),
   * drawn like the Claude app's "new chat": the first row of the sidebar list,
   * styled as the primary button, in the same rhythm as the nav items. A route
   * goes through `renderNavLink`, like the nav items; a callback is a button.
   * On phones it is the pill at the bottom of the drawer, beside the account.
   */
  primaryAction?: AppShellAction
  /**
   * Search entry. On md+ a row under the primary action ("Procurar" +
   * shortcut hint); on phones only a round magnifier floating at the bottom
   * left of the screen, as in the Claude app.
   */
  search?: AppShellSearch
  /**
   * Phones only: the app's name on top of the drawer (Claude's "Claude"),
   * linking to the app's home through `renderNavLink`. Desktop has none.
   */
  appName?: { label: string; href: string }
  /**
   * Sidebar collapse behavior. Defaults to `offcanvas`, the Claude-app chrome:
   * a fixed toolbar (toggle, back, forward), the sidebar fully hidden when
   * collapsed and peeking over the content on hover. With nothing in
   * `headerStart`/`headerEnd` the top header shows only on phones (where it
   * holds the sidebar trigger and `account`). `icon` keeps a rail of icons and
   * the toggle in the header.
   */
  collapsible?: React.ComponentProps<typeof Sidebar>['collapsible']
  /** Texts of the toolbar (offcanvas). */
  toolbarLabels?: Partial<AppToolbarLabels>
  /** Accessible label for the nav landmark. Defaults to `Navegação principal`. */
  navLabel?: string
  /**
   * Title centered in the phone header (Claude-app style). Defaults to the
   * label of the active nav item.
   */
  title?: React.ReactNode
  /** Accessible label of the phone header's menu button. */
  menuLabel?: string
  /** Whether the sidebar starts expanded (uncontrolled). Defaults to `true`. */
  defaultOpen?: boolean
  /**
   * Expanded state, controlled by the app together with `onOpenChange` — e.g.
   * to remember the user's choice across reloads (persistence is the app's).
   */
  open?: boolean
  /** Fired with the new expanded state on every toggle. */
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

export function AppShell({
  brand,
  sections,
  pathname,
  renderNavLink,
  footer,
  account,
  mobileAccount,
  drawerFooter,
  headerStart,
  headerEnd,
  notice,
  primaryAction,
  search,
  appName,
  collapsible = 'offcanvas',
  toolbarLabels,
  navLabel = 'Navegação principal',
  title,
  menuLabel = 'Abrir menu',
  defaultOpen = true,
  open,
  onOpenChange,
  children,
}: AppShellProps) {
  // `undefined` until hydrated: both headers render, CSS picks one, so phones
  // never flash the desktop header (which scrolls with the content).
  const mobileState = useMobileState()
  const isMobile = mobileState === true
  const peek = collapsible === 'offcanvas'
  const activeLabel = sections
    .flatMap((section) => section.items)
    .find((item) => isActive(item, pathname))?.label
  // Offcanvas without header content: no top bar on md+, like the Claude app;
  // the toolbar then takes the 48px row (else it lines up with the 56px bar).
  const desktopBar = !peek || Boolean(headerStart) || Boolean(headerEnd)
  let toolbarRow: string | undefined
  if (peek) toolbarRow = desktopBar ? 'md:pt-14' : 'md:pt-12'
  const sidebar = isMobile ? (
    <MobileSidebar
      brand={brand}
      appName={appName}
      search={search}
      headerStart={headerStart}
      {...drawerAccount(drawerFooter, mobileAccount, account ?? footer)}
      primaryAction={primaryAction}
      renderNavLink={renderNavLink}
    >
      <ShellNav
        sections={sections}
        pathname={pathname}
        renderNavLink={renderNavLink}
        navLabel={navLabel}
        labelTooltips={false}
        mobile
      />
    </MobileSidebar>
  ) : (
    <>
      {/* Offcanvas: the fixed toolbar sits on top of the sidebar (md+); with
          no brand the header is only that row, so the list starts right
          under the toolbar, as in the Claude app. */}
      <SidebarHeader className={cn(toolbarRow, !brand && 'p-0')}>
        {brand ? <div className="flex items-center gap-2 px-2 py-1.5">{brand}</div> : null}
      </SidebarHeader>
      <SidebarContent>
        <ShellNav
          sections={sections}
          pathname={pathname}
          renderNavLink={renderNavLink}
          navLabel={navLabel}
          primaryAction={primaryAction}
          search={search}
          labelTooltips={collapsible === 'icon'}
        />
      </SidebarContent>
      {footer ? <SidebarFooter>{footer}</SidebarFooter> : null}
    </>
  )
  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange}>
        <SidebarPeekProvider>
          <AppBarSlotProvider>
            {/* Desktop only, on the same JS signal as the headers: at the md edge
              (CSS desktop, JS phone) its `md:flex` would otherwise cover the
              phone menu button. */}
            {peek && mobileState !== true ? (
              <AppToolbar labels={toolbarLabels} className={desktopBar ? 'h-14' : 'h-12'} />
            ) : null}
            {peek ? (
              <PeekSidebar>{sidebar}</PeekSidebar>
            ) : (
              <Sidebar collapsible={collapsible}>
                {sidebar}
                <SidebarRail />
              </Sidebar>
            )}

            <SidebarInset>
              {/* Gated on `isMobile` — the SAME signal the sidebar folds on —
                never a CSS `md:` query, which disagrees with it by a pixel at
                the boundary (#1374). On phones the account menu (`account`)
                lives in the drawer's footer, as in the Claude app. */}
              <ShellHeaders
                mobile={mobileState}
                phone={{ title: title ?? activeLabel, menuLabel, end: headerEnd }}
                desktop={{ headerStart, headerEnd, toolbar: peek, desktop: desktopBar }}
              />
              {desktopBar ? null : (
                // The toolbar's row on md+, so the content starts below it.
                <div aria-hidden className="hidden h-12 shrink-0 md:block" />
              )}
              <ShellNotice mobile={mobileState}>{notice}</ShellNotice>
              <ShellScroll mobile={mobileState} underNotice={Boolean(notice)}>
                {children}
              </ShellScroll>
            </SidebarInset>
          </AppBarSlotProvider>
        </SidebarPeekProvider>
      </SidebarProvider>
    </TooltipProvider>
  )
}

// The static top header of tablets and desktops (phones use `MobileHeader`).
function ShellHeader({
  headerStart,
  headerEnd,
  toolbar,
  desktop,
  className,
}: {
  className?: string
  headerStart?: React.ReactNode
  headerEnd?: React.ReactNode
  /** The fixed toolbar owns the toggle on md+ (offcanvas). */
  toolbar: boolean
  /** Shown on md+ too (else phones only). */
  desktop: boolean
}) {
  const { open } = useSidebar()
  return (
    // Static header: first child of the viewport-locked flex-col inset, so it
    // stays put without `sticky` (the document does not scroll — see the
    // inner-scroll contract in SidebarProvider). `shrink-0` keeps its height.
    <header
      className={cn(
        'border-border bg-card/60 z-30 flex h-14 shrink-0 items-center gap-3 border-b px-4 backdrop-blur md:px-6',
        // Collapsed, the fixed toolbar sits over the header's left end.
        toolbar && !open && 'md:pl-28',
        !desktop && 'md:hidden',
        className,
      )}
    >
      <SidebarTrigger className={toolbar ? 'md:hidden' : undefined} />
      {headerStart}
      {/* Everything from here is right-aligned (the spacer pushes it over)
          regardless of whether footer/headerEnd are present. */}
      <div className="ml-auto flex items-center gap-2">{headerEnd}</div>
    </header>
  )
}

function ShellNav({
  sections,
  pathname,
  renderNavLink,
  navLabel,
  primaryAction,
  search,
  labelTooltips,
  mobile = false,
}: {
  sections: NavSection[]
  pathname: string
  renderNavLink: AppShellNavLink
  navLabel: string
  primaryAction?: AppShellAction
  search?: AppShellSearch
  /** Name the rows in a tooltip: only when the sidebar can fold to icons
   * (`collapsible="icon"`); elsewhere the label is always visible. */
  labelTooltips: boolean
  /** Phone sheet: native-size rows (17px label, 24px icon, 48px tall). */
  mobile?: boolean
}) {
  const { setOpenMobile } = useSidebar()
  const onNavigate = () => setOpenMobile(false)
  const content = (item: {
    icon: React.ComponentType
    label: string
    trailingIcon?: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  }) => (
    <>
      <item.icon />
      <span>{item.label}</span>
      {item.trailingIcon ? (
        <item.trailingIcon
          aria-hidden
          className="text-muted-foreground ms-auto size-3.5! group-data-[collapsible=icon]:hidden"
        />
      ) : null}
    </>
  )

  return (
    <>
      <ShellTopGroup
        primaryAction={primaryAction}
        search={search}
        renderNavLink={renderNavLink}
        onNavigate={onNavigate}
        labelTooltips={labelTooltips}
        mobile={mobile}
      />
      <nav aria-label={navLabel}>
        {sections.map((section, index) => (
          <SidebarGroup
            key={section.label}
            // No visible group names (one standard across apps); the name stays for screen readers.
            role={section.label ? 'group' : undefined}
            aria-label={section.label || undefined}
            // Unnamed groups read as one list: same row gap across group borders.
            className={cn(
              index > 0 && 'pt-0',
              index < sections.length - 1 && 'pb-0',
              (primaryAction || search) && index === 0 && 'pt-0',
            )}
          >
            <SidebarGroupContent>
              <SidebarMenu className={mobile ? 'gap-1' : 'gap-0.5'}>
                {section.items.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive(item, pathname)}
                      tooltip={labelTooltips ? item.label : undefined}
                      className={mobile ? MOBILE_NAV_ROW : undefined}
                    >
                      {renderNavLink(item, { onNavigate, children: content(item) })}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </nav>
    </>
  )
}

/** Two lines, the second shorter — the Claude app's menu glyph. */
function MenuGlyph() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
    >
      <path d="M4 8h16M4 16h10" />
    </svg>
  )
}

/**
 * Phone header: the round menu button on the left, the screen title centered
 * and the app's header actions on the right. Clears the status bar.
 */
function MobileHeader({
  title,
  menuLabel,
  end,
  className,
}: {
  title?: React.ReactNode
  menuLabel: string
  end?: React.ReactNode
  className?: string
}) {
  const { setOpenMobile } = useSidebar()
  const repaintKey = useThemeRepaintKey()
  return (
    // Floats over the scroller, translucent: the content blurs beneath it as
    // it scrolls, like the Claude app's bar.
    <header
      key={repaintKey}
      data-slot="mobile-header"
      className={cn(MOBILE_BAR, 'pt-safe px-safe absolute inset-x-0 top-0', className)}
    >
      <div className={cn('relative flex items-center gap-2 px-4', MOBILE_APP_BAR_ROW)}>
        <button
          type="button"
          aria-label={menuLabel}
          className={MOBILE_ROUND_BUTTON}
          onClick={() => setOpenMobile(true)}
        >
          <MenuGlyph />
        </button>
        {title ? (
          <div
            data-slot="mobile-header-title"
            className="pointer-events-none absolute inset-x-20 truncate text-center text-base font-semibold"
          >
            {title}
          </div>
        ) : null}
        <div className="ml-auto flex items-center gap-2">
          {end}
          {/* Page actions (`AppBarActions`) land here. */}
          <AppBarSlot />
        </div>
      </div>
    </header>
  )
}

/**
 * Phones: the search as a round magnifier at the right of the app name, on
 * top of the drawer (Claude's drawer header).
 */
function MobileSearchButton({
  search,
  onNavigate,
}: {
  search: AppShellSearch
  onNavigate: () => void
}) {
  const Icon = search.icon ?? SearchIcon
  return (
    <button
      type="button"
      data-slot="mobile-search"
      aria-label={search.label}
      className={cn(MOBILE_ROUND_BUTTON, 'ml-auto')}
      onClick={() => {
        onNavigate()
        search.onSelect()
      }}
    >
      <Icon aria-hidden />
    </button>
  )
}

/** The create action as a pill (Claude's "Nova conversa" / "Novo projeto"). */
function PrimaryPill({ item }: { item: AppShellAction }) {
  return (
    <span className="bg-primary text-primary-foreground pointer-events-auto inline-flex h-12 items-center gap-2.5 rounded-full px-5 text-base font-medium shadow-lg [&_svg]:size-5">
      <item.icon aria-hidden />
      {item.label}
    </span>
  )
}

/**
 * The sidebar as a phone sheet, laid out like the Claude app: brand on top,
 * native-size routes and, at the bottom, the account avatar on the left with
 * the create pill beside it.
 */
function MobileSidebar({
  brand,
  appName,
  search,
  headerStart,
  account,
  accountClassName,
  primaryAction,
  renderNavLink,
  children,
}: {
  brand?: React.ReactNode
  appName?: { label: string; href: string }
  search?: AppShellSearch
  headerStart?: React.ReactNode
  account?: React.ReactNode
  accountClassName: string
  primaryAction?: AppShellAction
  renderNavLink: AppShellNavLink
  children: React.ReactNode
}) {
  const { setOpenMobile } = useSidebar()
  const onNavigate = () => setOpenMobile(false)
  return (
    <>
      <SidebarHeader className="gap-3 px-4 pt-4">
        {brand || appName || search ? (
          <div data-slot="mobile-drawer-top" className="flex min-h-11 items-center gap-2">
            {brand ? (
              <div className="flex items-center gap-2 text-2xl font-semibold">{brand}</div>
            ) : null}
            {appName && !brand ? (
              <div data-slot="mobile-app-name" className="flex min-w-0 items-center">
                {renderNavLink(
                  { href: appName.href, label: appName.label, icon: House, match: 'exact' },
                  {
                    onNavigate,
                    children: (
                      <span className="truncate text-2xl font-semibold">{appName.label}</span>
                    ),
                  },
                )}
              </div>
            ) : null}
            {search ? <MobileSearchButton search={search} onNavigate={onNavigate} /> : null}
          </div>
        ) : null}
        {headerStart ? <div className="flex items-center">{headerStart}</div> : null}
      </SidebarHeader>
      <SidebarContent className="px-2">{children}</SidebarContent>
      <SidebarFooter className="min-h-4 flex-row items-center justify-between gap-3 px-4 pb-4">
        <div data-slot="mobile-account" className={cn('flex items-center', accountClassName)}>
          {account}
        </div>
        {primaryAction
          ? renderAction(
              primaryAction,
              renderNavLink,
              onNavigate,
              <PrimaryPill item={primaryAction} />,
            )
          : null}
      </SidebarFooter>
    </>
  )
}

/**
 * The SOLE content scroller (the document does not scroll — see the
 * inner-scroll contract in SidebarProvider). `overscroll-contain` stops a
 * nested scroller (e.g. the agenda grid) from chaining out and yanking the
 * shell. `scrollbar-gutter: stable` keeps the content from shifting when a
 * page starts to scroll; a screen that fills the viewport (marks itself
 * `data-fills-viewport`, e.g. a calendar grid) gets the gutter back. On
 * phones the translucent header floats over it (Claude app): the content
 * starts below the header and scrolls under it, and clears the home indicator.
 */
const PHONE_SCROLL =
  'pb-safe pt-[calc(env(safe-area-inset-top,0px)+3.375rem)] [scroll-padding-top:calc(env(safe-area-inset-top,0px)+3.375rem)]'
const PHONE_SCROLL_CSS =
  'max-md:pb-safe max-md:pt-[calc(env(safe-area-inset-top,0px)+3.375rem)] max-md:[scroll-padding-top:calc(env(safe-area-inset-top,0px)+3.375rem)]'

const PHONE_NOTICE = 'pt-[calc(env(safe-area-inset-top,0px)+3.375rem)]'
const PHONE_NOTICE_CSS = 'max-md:pt-[calc(env(safe-area-inset-top,0px)+3.375rem)]'
const PHONE_SCROLL_UNDER_NOTICE = 'pb-safe'
const PHONE_SCROLL_UNDER_NOTICE_CSS = 'max-md:pb-safe'

/**
 * The `notice` row: out of the scroller, so it spans the content edge to edge
 * (no scrollbar gutter) and stays put. On phones it starts below the floating
 * header, and the scroller then drops its own header offset.
 */
function ShellNotice({
  mobile,
  children,
}: {
  mobile: boolean | undefined
  children: React.ReactNode
}) {
  if (!children) return null
  let phone: string | undefined
  if (mobile === true) phone = PHONE_NOTICE
  else if (mobile === undefined) phone = PHONE_NOTICE_CSS
  return (
    <section data-slot="app-notice" aria-label="Aviso" className={cn('shrink-0', phone)}>
      {children}
    </section>
  )
}

function ShellScroll({
  mobile,
  underNotice,
  children,
}: {
  /** `undefined` before hydration: the phone offsets then come from CSS. */
  mobile: boolean | undefined
  /** A `notice` already clears the phone header above the scroller. */
  underNotice: boolean
  children: React.ReactNode
}) {
  let phone: string | undefined
  if (mobile === true) phone = underNotice ? PHONE_SCROLL_UNDER_NOTICE : PHONE_SCROLL
  else if (mobile === undefined)
    phone = underNotice ? PHONE_SCROLL_UNDER_NOTICE_CSS : PHONE_SCROLL_CSS
  return (
    <div
      data-slot="app-scroll"
      className={cn(
        'min-h-0 flex-1 [scrollbar-gutter:stable] overflow-y-auto max-md:flex max-md:flex-col overscroll-contain has-[[data-fills-viewport]]:[scrollbar-gutter:auto]',
        phone,
        // A screen that fills the viewport (a calendar grid) runs to the bottom
        // edge, under the home indicator, as the Claude app's full screens do.
        'has-[[data-fills-viewport]]:pb-0',
      )}
    >
      {children}
    </div>
  )
}

/**
 * The phone header or the desktop one, on the sidebar's own `isMobile` signal
 * (#1374). Before hydration (`undefined`) both render and CSS shows one, so a
 * phone never paints the desktop header first.
 */
function ShellHeaders({
  mobile,
  phone,
  desktop,
}: {
  mobile: boolean | undefined
  phone: Omit<React.ComponentProps<typeof MobileHeader>, 'className'>
  desktop: Omit<React.ComponentProps<typeof ShellHeader>, 'className'>
}) {
  const unknown = mobile === undefined
  return (
    <>
      {mobile === false ? null : (
        <MobileHeader {...phone} className={unknown ? 'md:hidden' : undefined} />
      )}
      {mobile === true ? null : (
        <ShellHeader {...desktop} className={unknown ? 'max-md:hidden' : undefined} />
      )}
    </>
  )
}
