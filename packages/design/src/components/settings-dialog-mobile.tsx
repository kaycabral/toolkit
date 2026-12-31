'use client'

import { ChevronLeft, ChevronRight, ExternalLink, FileText, Info, X } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import * as React from 'react'

import { useThemeRepaintKey } from '../hooks/use-theme-repaint-key'
import { cn } from '../lib/cn'
import { initials } from '../lib/initials'
import {
  MOBILE_BAR_ROW,
  MOBILE_SHEET_BAR,
  MOBILE_ROUND_BUTTON as ROUND,
} from '../lib/mobile-chrome'
import { AppBarSlot, AppBarSlotProvider } from './app-bar'
import { Avatar, AvatarFallback, AvatarImage } from './avatar'
import { DialogDescription, DialogTitle } from './dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown-menu'
import {
  AppearanceCard,
  type SettingsAppearanceLabels,
  type SettingsSignOut,
  type SettingsWorkspaces,
  SignOutRow,
  WorkspacesCard,
} from './settings-mobile-blocks'

// The open section's title on phones (null elsewhere), so `SettingsGroup`
// can skip a heading that repeats the app bar.
const MobileSectionTitle = React.createContext<string | null>(null)

export function useMobileSectionTitle(): string | null {
  return React.useContext(MobileSectionTitle)
}

/** What the phone home shows besides the sections. */
export type MobileSettingsExtras = {
  workspaces?: SettingsWorkspaces
  appearance?: SettingsAppearanceLabels
  signOut?: SettingsSignOut
  /** Headings of the section groups, by `group` (else the group itself). */
  groupLabels?: Readonly<Record<string, string>>
}

/*
 * The settings modal on phones, as the Claude app lays it out: a full-screen
 * sheet (rounded top, under the status bar) whose home is an inset-grouped
 * list — the account card, then one card per `group`, rows with icon, label
 * and chevron. A row pushes its section, with a round back button. The round
 * (i) on the right opens the app's version and links.
 */

export type SettingsAboutLink = {
  label: string
  href: string
  /** `document` for in-app documents (licenses); defaults to an external link. */
  kind?: 'external' | 'document'
}

export type SettingsAbout = {
  /** First line of the menu, e.g. `Fluxi v1.4.2 (a1b2c3d)`. */
  version?: React.ReactNode
  /** Policies, terms, licenses. */
  links?: readonly SettingsAboutLink[]
  /** After a divider (help and support). */
  support?: readonly SettingsAboutLink[]
}

export type SettingsDialogAccount<K extends string = string> = {
  name: string | null
  /** E-mail / handle (and plan), the card's second line. */
  secondary?: string | null
  avatarUrl?: string | null
  /** `square` for a business/workspace (`circle`, a person, by default). */
  shape?: 'circle' | 'square'
  /** Seeds the fallback color (e.g. the workspace id), as in its other avatars. */
  colorSeed?: string
  /** After the name, e.g. a dot for something elsewhere in the business. */
  nameStatus?: React.ReactNode
  /** After the second line, e.g. a status dot. */
  status?: React.ReactNode
  /** Section the card opens (e.g. the profile). */
  section?: K
}

type Section<K extends string> = {
  key: K
  label: string
  mobileLabel?: string
  icon?: React.ComponentType<{ className?: string }>
  description?: React.ReactNode
  group?: string
  homeHidden?: boolean
}

export type MobileSettingsLabels = {
  title: string
  back: string
  close: string
  about: string
}

function groupSections<K extends string>(sections: readonly Section<K>[]) {
  const groups: { label?: string; items: Section<K>[] }[] = []
  for (const section of sections) {
    const last = groups.at(-1)
    if (last && last.label === section.group) last.items.push(section)
    else groups.push({ label: section.group, items: [section] })
  }
  return groups
}

function AboutLink({ link }: { link: SettingsAboutLink }) {
  const Icon = link.kind === 'document' ? FileText : ExternalLink
  const external = link.kind !== 'document'
  return (
    <DropdownMenuItem asChild className="gap-3 py-2.5 text-base [&_svg]:size-5">
      <a
        href={link.href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noreferrer' : undefined}
      >
        <Icon aria-hidden />
        {link.label}
      </a>
    </DropdownMenuItem>
  )
}

function AboutMenu({ about, label }: { about: SettingsAbout; label: string }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger aria-label={label} className={ROUND}>
        <Info aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 rounded-sheet p-2">
        {about.version ? (
          <>
            <DropdownMenuLabel className="text-foreground px-3 py-2 text-base font-normal">
              {about.version}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
          </>
        ) : null}
        {about.links?.map((link) => (
          <AboutLink key={link.href} link={link} />
        ))}
        {about.links?.length && about.support?.length ? <DropdownMenuSeparator /> : null}
        {about.support?.map((link) => (
          <AboutLink key={link.href} link={link} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function MobileSettings<K extends string>({
  sections,
  current,
  view,
  onOpen,
  onBack,
  account,
  context,
  about,
  extras = {},
  labels,
  children,
}: {
  sections: readonly Section<K>[]
  current: K | undefined
  view: 'list' | 'section'
  onOpen: (key: K) => void
  onBack: () => void
  account?: SettingsDialogAccount<K>
  context?: SettingsDialogAccount<K>
  about?: SettingsAbout
  extras?: MobileSettingsExtras
  labels: MobileSettingsLabels
  children?: React.ReactNode
}) {
  // Phones name a section by its `mobileLabel` everywhere (bar, region, list).
  const active = sections
    .map((s) => ({ ...s, label: s.mobileLabel ?? s.label }))
    .find((s) => s.key === current)
  const inSection = view === 'section' && active !== undefined
  const repaintKey = useThemeRepaintKey()
  // The list and the sections scroll in the same element: a section starts at
  // its top, and the list comes back where it was left.
  const scrollerRef = React.useRef<HTMLDivElement>(null)
  const listTop = React.useRef(0)
  const section = inSection ? active.key : null
  React.useLayoutEffect(() => {
    scrollerRef.current!.scrollTop = section === null ? listTop.current : 0
  }, [section])
  const open = (key: K) => {
    listTop.current = scrollerRef.current!.scrollTop
    onOpen(key)
  }
  return (
    // A section's `AppBarActions` (e.g. a "+" to create) land on this bar.
    <AppBarSlotProvider>
      <div data-slot="settings-mobile" className="relative flex min-h-0 flex-1 flex-col">
        {/* The same translucent bar as the app's: it floats over the list,
          which scrolls under it. */}
        <div
          key={repaintKey}
          data-repaint={repaintKey}
          data-slot="settings-mobile-bar"
          className={cn(
            MOBILE_SHEET_BAR,
            'absolute inset-x-0 top-0 flex items-center px-4',
            MOBILE_BAR_ROW,
          )}
        >
          {inSection ? (
            <button type="button" aria-label={labels.back} className={ROUND} onClick={onBack}>
              <ChevronLeft aria-hidden />
            </button>
          ) : (
            <DialogPrimitive.Close aria-label={labels.close} className={ROUND}>
              <X aria-hidden />
            </DialogPrimitive.Close>
          )}
          <DialogTitle
            data-repaint={repaintKey}
            className="pointer-events-none absolute inset-x-20 truncate text-center text-base font-semibold"
          >
            {inSection ? active.label : labels.title}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {inSection ? active.label : labels.title}
          </DialogDescription>
          {!inSection && about ? (
            <div className="ml-auto">
              <AboutMenu about={about} label={labels.about} />
            </div>
          ) : null}
          {inSection ? <AppBarSlot className="ml-auto" /> : null}
        </div>

        <div
          ref={scrollerRef}
          data-slot="settings-mobile-scroller"
          className="pb-safe min-h-0 flex-1 overflow-y-auto overscroll-contain pt-14 [scroll-padding-top:3.5rem]"
        >
          {inSection ? (
            <div
              role="region"
              aria-label={active.label}
              data-slot="settings-dialog-content"
              className="grid gap-6 px-4 pt-2 pb-8"
            >
              {active.description ? (
                <p className="text-muted-foreground px-1 text-sm">{active.description}</p>
              ) : null}
              <MobileSectionTitle.Provider value={active.label}>
                {children}
              </MobileSectionTitle.Provider>
            </div>
          ) : (
            <SettingsHome
              label={labels.title}
              sections={sections}
              account={account}
              context={context}
              extras={extras}
              onOpen={open}
            />
          )}
        </div>
      </div>
    </AppBarSlotProvider>
  )
}

function AccountCard<K extends string>({
  account,
  onOpen,
}: {
  account: SettingsDialogAccount<K>
  onOpen: (key: K) => void
}) {
  const content = (
    <>
      <Avatar className="size-12" shape={account.shape}>
        {account.avatarUrl ? <AvatarImage src={account.avatarUrl} alt="" /> : null}
        <AvatarFallback colorSeed={account.colorSeed}>
          {initials(account.name, account.secondary ?? null)}
        </AvatarFallback>
      </Avatar>
      <span className="grid min-w-0 flex-1 text-left">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-base">{account.name}</span>
          {account.nameStatus}
        </span>
        {account.secondary ? (
          <span className="text-muted-foreground flex items-center gap-1.5 text-sm">
            <span className="truncate">{account.secondary}</span>
            {account.status}
          </span>
        ) : null}
      </span>
    </>
  )
  const section = account.section
  if (section === undefined) {
    return (
      <div className="bg-sheet-raised flex items-center gap-3 rounded-group p-4">{content}</div>
    )
  }
  return (
    <button
      type="button"
      onClick={() => onOpen(section)}
      className="bg-sheet-raised active:bg-muted flex cursor-pointer items-center gap-3 rounded-group p-4"
    >
      {content}
      <ChevronRight aria-hidden className="text-muted-foreground size-5 shrink-0" />
    </button>
  )
}

/** The home of the phone settings: account card, then a card per group. */
function SettingsHome<K extends string>({
  label,
  sections,
  account,
  context,
  extras,
  onOpen,
}: {
  label: string
  sections: readonly Section<K>[]
  account?: SettingsDialogAccount<K>
  context?: SettingsDialogAccount<K>
  extras: MobileSettingsExtras
  onOpen: (key: K) => void
}) {
  // The workspace switcher stands for the identity card, as in the Claude app.
  let top: React.ReactNode = null
  if (extras.workspaces) top = <WorkspacesCard workspaces={extras.workspaces} />
  else if (account) top = <AccountCard account={account} onOpen={onOpen} />
  return (
    <nav aria-label={label} className="grid gap-6 px-4 pt-2 pb-8">
      {top}
      {context ? <AccountCard account={context} onOpen={onOpen} /> : null}
      {groupSections(sections.filter((s) => !s.homeHidden)).map((group, index) => (
        <section key={group.label ?? index} className="grid gap-2">
          {group.label ? (
            <h3 className="text-muted-foreground px-4 text-sm first-letter:uppercase">
              {(group.label && extras.groupLabels?.[group.label]) ?? group.label}
            </h3>
          ) : null}
          <ul className="bg-sheet-raised overflow-hidden rounded-group">
            {group.items.map(({ key, label, mobileLabel, icon: Icon }) => (
              <li key={key} className="group/row">
                <button
                  type="button"
                  onClick={() => onOpen(key)}
                  className="active:bg-muted flex min-h-13 w-full cursor-pointer items-center gap-4 pl-4 text-left"
                >
                  {Icon ? (
                    <span aria-hidden className="text-foreground/80 flex shrink-0">
                      <Icon className="size-6" />
                    </span>
                  ) : null}
                  <span className="border-border flex min-h-13 flex-1 items-center gap-2 border-b pr-4 group-last/row:border-b-0">
                    <span className="flex-1 text-base">{mobileLabel ?? label}</span>
                    <ChevronRight aria-hidden className="text-muted-foreground size-5" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {extras.appearance ? <AppearanceCard labels={extras.appearance} /> : null}
      {extras.signOut ? <SignOutRow signOut={extras.signOut} /> : null}
    </nav>
  )
}
