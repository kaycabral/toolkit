'use client'

import * as React from 'react'

import { cn } from '../lib/cn'
import { isActive, type NavItem, type NavSection } from '../lib/nav'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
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

export type AppShellNavLink = (
  item: NavItem,
  props: { onNavigate: () => void; children: React.ReactNode },
) => React.ReactNode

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
  /** Compact account menu for the mobile header. Below `md` the sidebar (and its
   * `footer`) is off-canvas, so the account/Settings/Sign-out menu is otherwise
   * unreachable without opening the nav sheet (#1374). This slot surfaces the
   * SAME menu in the header — but as its COMPACT trigger (a bare avatar button),
   * not the wide sidebar footer, which would overflow a phone header. Rendered
   * `md:hidden`; on `md+` the sidebar `footer` owns the account menu. */
  account?: React.ReactNode
  /** Left of the top header, after the trigger (e.g. a context switcher). */
  headerStart?: React.ReactNode
  /** Right of the top header (e.g. notifications). */
  headerEnd?: React.ReactNode
  /**
   * Primary action on top of the sidebar (e.g. "Criar", "Publicar imóvel"),
   * drawn like the Claude app's "new chat": the first row of the sidebar list,
   * styled as the primary button, in the same rhythm as the nav items. Rendered through
   * `renderNavLink`, like the nav items.
   */
  primaryAction?: NavItem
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
  headerStart,
  headerEnd,
  primaryAction,
  collapsible = 'offcanvas',
  toolbarLabels,
  navLabel = 'Navegação principal',
  defaultOpen = true,
  open,
  onOpenChange,
  children,
}: AppShellProps) {
  const peek = collapsible === 'offcanvas'
  // Offcanvas without header content: no top bar on md+, like the Claude app;
  // the toolbar then takes the 48px row (else it lines up with the 56px bar).
  const desktopBar = !peek || Boolean(headerStart) || Boolean(headerEnd)
  let toolbarRow: string | undefined
  if (peek) toolbarRow = desktopBar ? 'md:pt-14' : 'md:pt-12'
  const sidebar = (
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
          {peek ? (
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
            <ShellHeader
              account={account}
              headerStart={headerStart}
              headerEnd={headerEnd}
              toolbar={peek}
              desktop={desktopBar}
            />
            {desktopBar ? null : (
              // The toolbar's row on md+, so the content starts below it.
              <div aria-hidden className="hidden h-12 shrink-0 md:block" />
            )}
            {/* The SOLE content scroller (the document does not scroll — see the
              inner-scroll contract in SidebarProvider). `overscroll-contain`
              stops a nested scroller (e.g. the agenda grid) from chaining out
              and yanking the shell. */}
            <div
              data-slot="app-scroll"
              // `scrollbar-gutter: stable` keeps the content from shifting
              // when a page starts to scroll; a screen that fills the viewport
              // (marks itself `data-fills-viewport`, e.g. a calendar grid)
              // gets the gutter back.
              className="min-h-0 flex-1 [scrollbar-gutter:stable] overflow-y-auto overscroll-contain has-[[data-fills-viewport]]:[scrollbar-gutter:auto]"
            >
              {children}
            </div>
          </SidebarInset>
        </SidebarPeekProvider>
      </SidebarProvider>
    </TooltipProvider>
  )
}

// The static top header. Extracted so it can read `useSidebar().isMobile` — the
// SAME gate the sidebar uses to fold into an off-canvas Sheet. The mobile account
// menu MUST flip on that identical signal, never on a separate CSS `md:` query:
// on a real phone `window.innerWidth` (what `useIsMobile` reads) and the CSS
// `@media (min-width:768px)` disagree by a pixel at the boundary, so a CSS-gated
// account menu could hide (`md:` = desktop) at the exact width where the sidebar
// already folded away (`isMobile` = mobile) — leaving BOTH account menus gone and
// a blank footer. One source of truth closes that gap: the header account menu
// shows iff `isMobile`, in perfect lockstep with the sidebar.
function ShellHeader({
  account,
  headerStart,
  headerEnd,
  toolbar,
  desktop,
}: {
  account?: React.ReactNode
  headerStart?: React.ReactNode
  headerEnd?: React.ReactNode
  /** The fixed toolbar owns the toggle on md+ (offcanvas). */
  toolbar: boolean
  /** Shown on md+ too (else phones only). */
  desktop: boolean
}) {
  const { isMobile, open } = useSidebar()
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
      )}
    >
      <SidebarTrigger className={toolbar ? 'md:hidden' : undefined} />
      {headerStart}
      {/* Everything from here is right-aligned (the spacer pushes it over)
          regardless of whether footer/headerEnd are present. */}
      <div className="ml-auto flex items-center gap-2">
        {/* When the sidebar is folded off-canvas (mobile), its footer account
            menu is unreachable, so surface the account menu here — as its COMPACT
            trigger (`account`), never the wide sidebar `footer` which would
            overflow a phone header. Gated on the SAME `isMobile` as the sidebar
            (not a CSS `md:` query) so the two never disagree at the breakpoint and
            leave no account menu at all (#1374, blank-footer follow-up). */}
        {account && isMobile ? <div className="flex items-center">{account}</div> : null}
        {headerEnd}
      </div>
    </header>
  )
}

function ShellNav({
  sections,
  pathname,
  renderNavLink,
  navLabel,
  primaryAction,
  labelTooltips,
}: {
  sections: NavSection[]
  pathname: string
  renderNavLink: AppShellNavLink
  navLabel: string
  primaryAction?: NavItem
  /** Name the rows in a tooltip: only when the sidebar can fold to icons
   * (`collapsible="icon"`); elsewhere the label is always visible. */
  labelTooltips: boolean
}) {
  const { setOpenMobile } = useSidebar()
  const onNavigate = () => setOpenMobile(false)
  const content = (item: NavItem) => (
    <>
      <item.icon />
      <span>{item.label}</span>
    </>
  )

  return (
    <>
      {primaryAction ? (
        // The first row of the list, like the Claude app's "new chat": same
        // height and spacing as the nav rows, in the primary button colors. Its group keeps no
        // bottom padding and the first nav group no top padding, so the gap
        // to the first route is a row gap, not two group paddings.
        <SidebarGroup className="pb-0.5">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                tooltip={labelTooltips ? primaryAction.label : undefined}
                className="bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground font-medium shadow-xs"
              >
                {renderNavLink(primaryAction, { onNavigate, children: content(primaryAction) })}
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      ) : null}
      <nav aria-label={navLabel}>
        {sections.map((section, index) => (
          <SidebarGroup
            key={section.label}
            className={primaryAction && index === 0 ? 'pt-0' : undefined}
          >
            {section.label ? <SidebarGroupLabel>{section.label}</SidebarGroupLabel> : null}
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {section.items.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive(item, pathname)}
                      tooltip={labelTooltips ? item.label : undefined}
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
