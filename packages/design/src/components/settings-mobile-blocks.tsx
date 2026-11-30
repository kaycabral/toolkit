'use client'

import { Check, LogOut, Plus } from 'lucide-react'
import { useTheme } from 'next-themes'

import { cn } from '../lib/cn'
import { initials } from '../lib/initials'
import { Avatar, AvatarFallback, AvatarImage } from './avatar'

/*
 * Blocks of the phone settings home, as the Claude iOS app draws them: the
 * workspace switcher on top, the appearance tiles and "Sair" at the end.
 */

export type SettingsWorkspace = {
  id: string
  name: string
  /** Second line: e-mail and plan, kind ("Free", "Team")… */
  description?: string
  avatarUrl?: string | null
}

export type SettingsWorkspaces = {
  items: readonly SettingsWorkspace[]
  current: string
  onSelect: (id: string) => void
  /** "Adicionar conta" / "Novo espaço"; left out without it. */
  onAdd?: () => void
  addLabel?: string
  /** Heading over the card (e.g. "Unidades" for the second level). */
  title?: string
}

export type SettingsSignOut = { label?: string; onSelect: () => void }

export type SettingsAppearanceLabels = {
  title: string
  light: string
  dark: string
  system: string
}

export function WorkspacesCard({ workspaces }: { workspaces: SettingsWorkspaces }) {
  const list = <WorkspacesList workspaces={workspaces} />
  if (!workspaces.title) return list
  return (
    <section className="grid gap-2">
      <h3 className="text-muted-foreground px-4 text-sm">{workspaces.title}</h3>
      {list}
    </section>
  )
}

function WorkspacesList({ workspaces }: { workspaces: SettingsWorkspaces }) {
  return (
    <ul aria-label={workspaces.title} className="bg-card overflow-hidden rounded-2xl">
      {workspaces.items.map((item) => {
        const current = item.id === workspaces.current
        return (
          <li key={item.id} className="group/row">
            <button
              type="button"
              aria-current={current || undefined}
              onClick={() => workspaces.onSelect(item.id)}
              className="active:bg-muted flex w-full cursor-pointer items-center gap-3 pl-4 text-left"
            >
              <span className="flex size-12 shrink-0 items-center justify-center">
                {current ? (
                  <Avatar className="size-12">
                    {item.avatarUrl ? <AvatarImage src={item.avatarUrl} alt="" /> : null}
                    <AvatarFallback className="bg-background text-base">
                      {initials(item.name, null)}
                    </AvatarFallback>
                  </Avatar>
                ) : null}
              </span>
              <span className="border-border flex min-h-18 flex-1 items-center gap-2 border-b py-3 pr-4">
                <span className="grid min-w-0 flex-1">
                  <span className="truncate text-base">{item.name}</span>
                  {item.description ? (
                    <span className="text-muted-foreground truncate text-sm">
                      {item.description}
                    </span>
                  ) : null}
                </span>
                {current ? <Check aria-hidden className="text-info size-6" /> : null}
              </span>
            </button>
          </li>
        )
      })}
      {workspaces.onAdd ? (
        <li>
          <button
            type="button"
            onClick={workspaces.onAdd}
            className="text-info active:bg-muted flex min-h-14 w-full cursor-pointer items-center gap-3 pl-4 text-left text-base"
          >
            <span className="flex size-12 shrink-0 items-center justify-center">
              <Plus aria-hidden className="size-6" />
            </span>
            {workspaces.addLabel ?? 'Adicionar'}
          </button>
        </li>
      ) : null}
    </ul>
  )
}

/** A tiny window mock in the theme's colors (the Claude app's tiles). */
function ThemeTile({ tone }: { tone: 'light' | 'dark' | 'system' }) {
  const light = 'bg-white border-neutral-200'
  const dark = 'bg-neutral-900 border-neutral-700'
  return (
    <span
      aria-hidden
      className={cn(
        'relative block h-16 w-full overflow-hidden rounded-xl border',
        tone === 'dark' ? dark : light,
      )}
    >
      {tone === 'system' ? (
        <span className="absolute inset-0 bg-neutral-900 [clip-path:polygon(100%_0,100%_100%,0_100%)]" />
      ) : null}
      <span className="absolute top-3 left-3 h-1 w-8 rounded-full bg-neutral-400" />
      <span className="absolute top-5 left-3 h-1 w-5 rounded-full bg-neutral-400" />
      <span className="bg-primary absolute right-3 bottom-3 size-3 rounded-full" />
    </span>
  )
}

const TONES = ['light', 'dark', 'system'] as const

export function AppearanceCard({ labels }: { labels: SettingsAppearanceLabels }) {
  const { theme, setTheme } = useTheme()
  // Only rendered in an open dialog (client side), so the stored theme is known.
  const value = theme
  return (
    <section className="grid gap-2">
      <h3 className="text-muted-foreground px-4 text-sm">{labels.title}</h3>
      <div
        role="radiogroup"
        aria-label={labels.title}
        className="bg-card grid grid-cols-3 gap-3 rounded-2xl p-4"
      >
        {TONES.map((tone) => {
          const checked = value === tone
          return (
            <button
              key={tone}
              type="button"
              role="radio"
              aria-checked={checked}
              onClick={() => setTheme(tone)}
              className="group/tile grid cursor-pointer justify-items-center gap-2 outline-none"
            >
              <span
                className={cn(
                  'w-full rounded-2xl p-0.5 ring-2 ring-transparent',
                  checked && 'ring-info',
                )}
              >
                <ThemeTile tone={tone} />
              </span>
              <span className={cn('text-base', checked ? 'text-info' : 'text-foreground/80')}>
                {labels[tone]}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export function SignOutRow({ signOut }: { signOut: SettingsSignOut }) {
  return (
    <button
      type="button"
      onClick={signOut.onSelect}
      className="bg-card text-destructive active:bg-muted flex min-h-14 w-full cursor-pointer items-center gap-4 rounded-2xl px-4 text-left text-base"
    >
      <LogOut aria-hidden className="size-6" />
      {signOut.label ?? 'Sair'}
    </button>
  )
}
