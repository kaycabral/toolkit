# @cbrl/design

Design system for React apps on Radix primitives and Tailwind CSS v4:
shadcn-style components, an app shell with sidebar navigation, and design tokens
with an overridable brand.

```sh
pnpm add @cbrl/design next-themes react react-dom tailwindcss
```

## Setup

Import the stylesheet once, in the app's global CSS. It brings Tailwind, the
tokens, and an `@source` that makes Tailwind generate the classes used inside
this package.

```css
/* src/app/globals.css */
@import '@cbrl/design/globals.css';

/* Brand: redefine tokens, don't fork the package. */
:root {
  --primary: oklch(0.48 0.092 208);
  --primary-foreground: oklch(0.99 0.003 210);
}
```

Mount `ThemeProvider` (a client wrapper over `next-themes`, same props) and
`<Toaster />` in the root layout if you use dark mode or toasts. `next-themes`
is a peer dependency so the app and the toaster share one theme state. It
defaults to `attribute="class"`, `defaultTheme="system"` and `enableSystem`:
the app follows the system until the user picks a theme (`ThemeSetting`).

```tsx
// src/app/layout.tsx
import { ThemeProvider, Toaster } from '@cbrl/design'

;<ThemeProvider disableTransitionOnChange>
  {children}
  <Toaster />
</ThemeProvider>
```

### Surfaces and elevation

Light mode paints the page (`--background`) and the sidebar a soft gray
(`oklch(0.985 0 0)`, a step lighter than the `0.97` hover fills `--accent` and
`--sidebar-accent`, so hover stays visible), and cards and popovers white, so
content surfaces stand out. In dark mode the
popover is a step lighter than the card (shadows barely show on dark). Use
`shadow-popup` for floating surfaces that sit over content (event popups,
detail cards):

```tsx
<div className="bg-popover text-popover-foreground shadow-popup rounded-xl">…</div>
```

Prefer `bg-card` (not `bg-background`) for anything that must match the card it
sits on. To keep an all-white page, redefine `--background` and `--sidebar` in
your `:root`.

## Usage

```tsx
import { Button, Input, Label } from '@cbrl/design'
```

Every client component ships with its `'use client'` directive, so the package
works from Server Components; the barrel itself is server-safe.

### Icons and helpers

`WhatsappIcon` (`currentColor`) and `GoogleIcon` (multicolor "G") are
decorative by default; pass `title` to give them an accessible name. Size them
with a class (`className="size-4"`).

`initials(primary, fallback?)` derives avatar-fallback initials: the first
letters of the first two words, or the first two characters of a single word,
or `'?'`.

```tsx
<AvatarFallback>{initials(user.name, user.email)}</AvatarFallback>
```

### Avatar group

`AvatarGroup` overlaps its avatars. Pass `max` to show the first N and collapse
the rest into a "+K" `AvatarGroupCount` (accessible name `"+K"`, language-neutral;
pass a localized `overflowLabel`). Without `max` it renders every child, as before.

```tsx
<AvatarGroup max={3} overflowLabel={(n) => `mais ${n} pessoas`}>
  {members.map((m) => (
    <Avatar key={m.id}>
      <AvatarImage src={m.avatarUrl} alt={m.name} />
      <AvatarFallback>{initials(m.name)}</AvatarFallback>
    </Avatar>
  ))}
</AvatarGroup>
```

### Status

`StatusDot` is a small status indicator: `tone` (`neutral`, `success`,
`warning`, `destructive`, `info`; `muted` is an alias of `neutral`), `size` (`sm`, `default`, `lg`) and an optional
`pulse` ring (off under reduced motion). Give it a `label` when nothing next to
it says the status; without one it is decorative (`aria-hidden`).

```tsx
<span className="flex items-center gap-2">
  <StatusDot tone="success" pulse /> Sincronizado
</span>
<StatusDot tone="destructive" label="Falha na sincronização" />
```

`Badge` takes the same `tone` (`neutral`, `success`, `warning`, `info`,
`destructive`) as a soft tint for status text: `<Badge tone="success">Ativo</Badge>`.
The older `variant="success" | "warning" | "info"` keep working.

### Semantic color tokens

Use these instead of raw palette colors (`green-600`, `red-500`, `amber-*`) when
the color means something. All have light and dark values and are Tailwind
utilities (`bg-success`, `text-negative`, `border-warning`, ...):

| Token                                                                    | Use                                                  |
| ------------------------------------------------------------------------ | ---------------------------------------------------- |
| `success`, `success-foreground`                                          | Solid fill for OK/done/active, text on it            |
| `warning`, `warning-foreground`                                          | Solid fill for pending/attention, text on it         |
| `info`, `info-foreground`                                                | Solid fill for informational/in progress, text on it |
| `success-muted`, `success-muted-foreground` (also `warning-*`, `info-*`) | Soft banner/badge fill and the text on it            |
| `destructive`                                                            | Errors and destructive actions (existing)            |
| `positive`, `negative`                                                   | Finance amounts: income vs expense (`text-positive`) |

Every foreground pair and `positive`/`negative` on the page meet WCAG AA (4.5:1).

### Categorical data palette

For things told apart by color without a meaning (groups, labels,
institutions, chart series), use `data-1` … `data-10` instead of Tailwind
palette classes: `bg-data-3`, `text-data-7`, `border-data-1`. Ten hues at even
lightness, with light and dark values; each reaches 4.5:1 on `card`, so they
work as dots, icons and badge text. Assign in order (`data-1` first) and cycle
with `index % 10`. `data-11` … `data-13` (brown, wine, plum) are deeper tones for
when ten are not enough. `chart-1` … `chart-5` stay as the neutral chart ramp.

```tsx
const color = `bg-data-${(index % 10) + 1}` // list every class literally if Tailwind must see it
<span className="bg-data-2 size-2 rounded-full" aria-hidden />
```

Brand colors of third parties (WhatsApp green, bank logos) are not tokens:
keep them in the app's data module. The old `--wa` / `bg-wa` token was removed.

For places CSS variables do not reach (OG images, emails), the light-theme
values are exported as plain strings (`tokens.data1` … `tokens.data13` too):

```ts
import { tokens } from '@cbrl/design/tokens'

tokens.success.hex // '#008236'
tokens.negative.oklch // 'oklch(0.577 0.245 27.325)'
```

### Button group

`ButtonGroup` joins related buttons into one control (shadcn's button-group):
inner borders and radii collapse, the focused button rises above its
neighbors, and `orientation="vertical"` stacks them. `ButtonGroupSeparator`
draws a divider (useful between same-variant buttons) and `ButtonGroupText`
holds a label or addon. Nest groups to space them (`gap-2`).

Split button (main action + menu of related actions):

```tsx
import {
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@cbrl/design'
import { ChevronDown } from 'lucide-react'

;<ButtonGroup aria-label="Salvar">
  <Button onClick={save}>Salvar</Button>
  <ButtonGroupSeparator />
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button size="icon" aria-label="Mais opções de salvar">
        <ChevronDown />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem onSelect={saveAsDraft}>Salvar como rascunho</DropdownMenuItem>
      <DropdownMenuItem onSelect={saveAndNew}>Salvar e criar outro</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</ButtonGroup>
```

### Page layout

`Container` centers content and caps its width; `gutter` adds the horizontal
padding (vertical spacing stays with the caller). Use `asChild` to render a
semantic element.

| `size`  | max width        |     | `gutter` | padding                  |
| ------- | ---------------- | --- | -------- | ------------------------ |
| `prose` | 840px            |     | `none`   | — (default)              |
| `sm`    | 1120px           |     | `sm`     | `px-6`                   |
| `md`    | 1200px (default) |     | `md`     | `px-6 sm:px-10 lg:px-14` |
| `lg`    | 1280px           |     |          |                          |
| `xl`    | 1600px           |     |          |                          |

```tsx
import { Container, PageHeader, PageHeaderSkeleton, Button } from '@cbrl/design'

<Container asChild size="xl" className="px-4 py-5 md:px-6 md:py-8">
  <main>
    <PageHeader
      title="Imóveis"
      description="Gerencie seus imóveis."
      actions={<Button>Novo imóvel</Button>}
      className="mb-6 md:mb-8"
    />
  </main>
</Container>

// loading.tsx
<PageHeaderSkeleton titleWidth="w-32" descriptionWidth={null} />
```

### Page patterns (Claude)

Building blocks of Claude's collection and detail pages.

```tsx
import {
  CreateTile, CreateTiles, DetailHeader, DropdownMenuItem, EmptyState, PageHeader,
  PageToolbar, Tabs, TabsList, TabsTrigger,
} from '@cbrl/design'

// Display title + pill tabs + toolbar (search, filter, sort, view toggle, pill button)
<PageHeader
  title="Artefatos"
  titleSize="display"
  tabs={<Tabs value="all"><TabsList>…</TabsList></Tabs>}
  toolbar={<>{searchButton}{filterMenu}<Button>Nova tarefa</Button></>}
/>
// The same row standalone
<PageToolbar start={tabs}>{toolbar}</PageToolbar>

// "Crie algo novo"
<CreateTiles label="Crie algo novo">
  <CreateTile icon={<FileIcon />} label="Documentos" color="#1d4ed8" onClick={…} />
  <CreateTile icon={<SheetIcon />} label="Planilha" badge="Beta" render={(c) => <Link href="/new">{c}</Link>} />
</CreateTiles>

// Page-level empty state with artwork and templates
<EmptyState
  variant="plain"
  illustration={<Stopwatch />}
  title="Nenhuma tarefa agendada ainda."
  action={{ label: 'Configurar manualmente', onClick }}
  suggestionsLabel="Modelos"
  suggestions={[{ icon: <Sun />, title: 'Resumo diário', description: '…', meta: 'Dias úteis às 8:00', onSelect }]}
/>

// Detail page top bar: trail, title ▾ menu, actions
<DetailHeader
  parents={[{ label: 'Projetos', render: (c) => <Link href="/projetos">{c}</Link> }]}
  title="Teste 2"
  menu={<DropdownMenuItem>Renomear</DropdownMenuItem>}
  actions={<Button variant="ghost">Compartilhar</Button>}
/>
```

### Panels, onboarding and dates (Claude)

```tsx
import {
  DatePickerButton, OnboardingDialog, SetupRow, SidePanel, SplitView,
} from '@cbrl/design'

// Resizable right panel (shadcn `resizable`); `open` collapses it
<SplitView open={panelOpen} defaultPanelSize="35" panel={
  <SidePanel title="Índice" onClose={() => setPanelOpen(false)}>…</SidePanel>
}>
  <Chat />
</SplitView>

// Feature intro / setup dialog
<OnboardingDialog open={open} onOpenChange={setOpen} hero={<Art />}
  title="Claude é seu assistente de reuniões" description="…"
  steps={{ count: 2, current: 0 }} cta={{ label: 'Continuar', onSelect: next }}>
  <SetupRow icon={<CalendarDays />} title="Google Calendar" action={<Button>Conectar</Button>} />
</OnboardingDialog>

// Jump-to-date icon button with a "Hoje" footer
<DatePickerButton value={day} onValueChange={setDay} />
```

`AppShell` takes `search={{ label: 'Procurar', shortcut: '⌘K', onSelect: () => setOpen(true) }}`:
a row under the primary action (shortcut hint on md+) that opens your `CommandDialog`.
`ResizablePanelGroup` / `ResizablePanel` / `ResizableHandle` are exported as in shadcn.

### File upload (Dropzone)

`Dropzone` is a dashed drop area that also opens the file picker on click,
Enter or Space (it is a button; the file input stays hidden). Files are
filtered before `onFiles(files, rejected)`: `accept` (same syntax as
`<input accept>`), `maxSize` in bytes and `multiple` (off: only the first file
passes). Each rejection says why (`'type' | 'size' | 'count'`). `hint` and
`error` render under it and are linked with `aria-describedby`; `error` also
sets `data-invalid` (red border). While dragging over it the border and text use the
interactive accent (`data-dragging`).

```tsx
<Dropzone
  accept="image/*"
  multiple
  maxSize={5 * 1024 * 1024}
  hint="PNG ou JPG, até 5 MB"
  error={error}
  onFiles={(files, rejected) => {
    setError(rejected.length ? `${rejected.length} arquivo(s) ignorado(s)` : undefined)
    upload(files)
  }}
>
  Arraste fotos ou clique para escolher
</Dropzone>
```

### Pickers, prose and sign-in (Claude)

```tsx
import { CodeBlock, GoogleIcon, IconPicker, Prose, SocialButton, SwatchPicker } from '@cbrl/design'

// Radiogroups with roving keyboard, interactive selection ring and labels
<SwatchPicker aria-label="Cor" value={color} onValueChange={setColor}
  options={[{ value: 'blue', label: 'Azul', color: '#2563eb' }]} />
<IconPicker aria-label="Ícone" value={icon} onValueChange={setIcon}
  options={[{ value: 'home', label: 'Casa', icon: Home }]} />

// Rendered markdown / long text
<Prose><Markdown>{text}</Markdown></Prose>
<CodeBlock language="bash" code="pnpm add @cbrl/design" />

// Login provider
<SocialButton icon={<GoogleIcon />} onClick={signIn}>Continuar com Google</SocialButton>
```

Menus: checks of `DropdownMenuCheckboxItem`/`RadioItem` use the interactive accent and
submenu chevrons are muted; put a `Kbd` inside `DropdownMenuShortcut` for key hints.

### Theme toggle

`ThemeToggle` flips light/dark through `next-themes` (mount `ThemeProvider`).
`variant="icon"` (default) is a ghost sun/moon button; `variant="text"` is a mono
uppercase label. Labels default to pt-BR and are overridable via `labels`.

```tsx
<ThemeToggle
  variant="text"
  labels={{
    light: 'light',
    dark: 'dark',
    switchToLight: 'Switch to light theme',
    switchToDark: 'Switch to dark theme',
  }}
/>
```

`SheetContent`, `DialogContent` and `DialogFooter` take `closeLabel` to localize
their built-in close button (default `"Close"`).

### App shell

`AppShell` renders the whole authenticated layout (collapsible sidebar with brand,
grouped navigation and footer, sticky header, content inset). Routing stays in
the app: you render each nav link, so the package never imports `next`.

By default (`collapsible="offcanvas"`) it behaves like the Claude app on `md+`:
a fixed toolbar on the top left holds the sidebar toggle (`Ctrl/⌘+B`) and the
history back/forward buttons (disabled, as in the Claude app, when the
browser's Navigation API says there is nowhere to go); collapsed, the sidebar is fully hidden, and
hovering the toggle or the window's left edge (the rail) slides it in over the
content until the pointer leaves; clicking pins it, and clicking the rail of a
pinned sidebar collapses it. `collapsible="icon"` keeps the rail of icons and
the toggle in the header. Toolbar texts: `toolbarLabels`. With nothing in
`headerStart`/`headerEnd`, the top bar shows only on phones (where it holds the
sidebar trigger and `account`), as in the Claude app: put context switchers in
the account menu and the primary action in `primaryAction` (a nav item: the
first, highlighted row of the sidebar list, e.g. "Criar"). `brand` is optional; the Claude-app chrome
leaves it out.

```tsx
'use client'

import { AppShell as BaseAppShell, type NavSection } from '@cbrl/design'
import { LayoutDashboard } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const SECTIONS: readonly NavSection[] = [
  {
    label: 'Operations',
    items: [{ href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, match: 'prefix' }],
  },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <BaseAppShell
      brand={<span className="text-base font-semibold">Acme</span>}
      sections={SECTIONS}
      pathname={usePathname()}
      renderNavLink={(item, { onNavigate, children: content }) => (
        <Link href={item.href} onClick={onNavigate}>
          {content}
        </Link>
      )}
    >
      {children}
    </BaseAppShell>
  )
}
```

The content scrolls in one container that keeps a stable scrollbar gutter (no
shift when a page starts to scroll); a screen that fills the viewport marks an
element `data-fills-viewport` to drop the gutter. The shell handles the
`<nav aria-label>` landmark, the active item, closing the
mobile drawer and tooltips when collapsed. The sidebar primitives (`Sidebar`,
`SidebarProvider`, `SidebarMenu*`, `useSidebar`, …) are exported for custom shells,
and so is the Claude-app behavior: inside `SidebarProvider`, wrap the shell in
`SidebarPeekProvider` and use `PeekSidebar` (instead of `Sidebar`) and
`AppToolbar`; leave `APP_TOOLBAR_HEIGHT` free at the top of the sidebar and of
the content. `useSidebarPeek()` tells whether the sidebar is peeking.

#### On phones

Below `md` (the same `useIsMobile` signal the sidebar folds on) the shell takes
the Claude iOS app's layout; tablets and desktops are unchanged:

- **Header:** a round menu button on the left, the screen title centered (the
  active nav item's label, or `title`) and `headerEnd` on the right. No border.
- **Drawer:** most of the screen wide, brand on top, routes as native rows
  (48px, 17px label, 24px icon), `headerStart` under the brand; at the bottom
  the account on the left and the `primaryAction` pill beside it. The account
  is, in order: `mobileAccount` (the Claude app's round initials; tapping runs
  `onOpen`, typically opening the settings — no menu), else `account`, else
  `footer` folded into a round button showing only its first child.
- **Create:** `primaryAction` also floats as a pill on the bottom right of the
  content (the content scroller leaves room for it).
- **Safe areas:** the header clears the status bar/notch and the content, the
  drawer and the settings sheet clear the home indicator / gesture bar. They
  only apply when the app opts into edge-to-edge, which every app should:

  ```ts
  // app/layout.tsx
  export const viewport: Viewport = { viewportFit: 'cover' /* … */ }
  ```

  The `pt-safe`, `pb-safe` and `px-safe` utilities do the same on an app's own
  fixed or full-screen surfaces.

- **Type scale:** the root font is 17px (iOS Body) on phones, so `text-base` is
  17px, `text-sm` ≈ 15 (Subheadline), `text-xs` ≈ 13 (Footnote), and icons,
  rows and touch targets grow with it. Desktop keeps 16px.

#### Phone building blocks (iOS)

Measured on the Claude iOS app. Radii are tokens: `rounded-group` (24pt,
inset grouped cards) and `rounded-sheet` (28pt, sheets, action sheets and
phone popovers). In dark mode the phone surfaces follow the app: list screens
`bg-sunken` (≈ #0d0d0d), sheets `bg-sheet` (≈ #181818), cards on them
`bg-sheet-raised` (≈ #242424). The drawer is 80% of the screen (max 22rem).

```tsx
import {
  ActionSheet, AppBarButton, GroupedList, GroupedListItem, MobileHeader, SearchInput, Switch,
} from '@cbrl/design'

// 44pt round buttons at the ends, title centered on the screen
<MobileHeader title="Configurações"
  start={<AppBarButton aria-label="Fechar"><X /></AppBarButton>}
  end={<AppBarButton aria-label="Sobre"><Info /></AppBarButton>} />

// Inset grouped rows (52pt): icon, label/description, value, accessory
<GroupedList title="Conta" footer="Vale para todos os dispositivos.">
  <GroupedListItem icon={<User />} accessory="chevron" onClick={openProfile}>Perfil</GroupedListItem>
  <GroupedListItem icon={<CreditCard />} value="Plano Team" accessory="chevron" onClick={openBilling}>
    Cobrança
  </GroupedListItem>
  <GroupedListItem accessory={<Switch aria-label="Notificações" />}>Notificações</GroupedListItem>
  <GroupedListItem accessory="check">Pessoal</GroupedListItem>
  <GroupedListItem destructive onClick={signOut}>Sair</GroupedListItem>
</GroupedList>

// Bottom action sheet; picking closes it, then runs onSelect
<ActionSheet open={open} onOpenChange={setOpen} title="Conversa"
  actions={[
    { label: 'Renomear', icon: <Pencil />, onSelect: rename },
    { label: 'Excluir', icon: <Trash2 />, destructive: true, onSelect: remove },
  ]} />

// Pill search ("Pesquisar"): 44pt on phones, 36px on md+
<SearchInput aria-label="Pesquisar" placeholder="Pesquisar" value={q} onChange={(e) => setQ(e.target.value)} />
```

Rows without `onClick` are static (for switch rows, the switch is the
control). `ActionSheet` defaults its dismiss row to "Cancelar"
(`cancelLabel`).

### Tabs and scrolling strips

`TabsList` (both variants) never hides the active tab: when the tabs don't
fit it scrolls sideways without a scrollbar, fades only the edges that hide
tabs (`data-fade-start` / `data-fade-end`) and brings the active tab into view
on mount, resize and change (first tab to the start, last to the end, others
centered; instant under `prefers-reduced-motion`). Opt out with
`scrollable={false}`.

```tsx
<Tabs defaultValue="all">
  <TabsList variant="line">
    <TabsTrigger value="all">All</TabsTrigger>
    <TabsTrigger value="overdue">
      Overdue <TabsCount tone="destructive">2</TabsCount>
    </TabsTrigger>
  </TabsList>
</Tabs>
```

The same behavior for any horizontal strip (a nav row with `aria-current`):
`useScrollStrip(ref, '[aria-current="page"]')` returns `{ start, end }` (which
edges hide content). `useElementSize()` returns a React 19 cleanup ref and the
element's `{ width, height }`, following resizes:

```tsx
const [ref, { width }] = useElementSize()
return <div ref={ref}>{width > 480 ? <Wide /> : <Narrow />}</div>
```

### Settings dialog

`SettingsDialog` is the settings modal in the Claude app's layout: a
"Configurações" title bar, a filled search box (with a clear button) over the
section nav (a column from `sm`, a sideways-scrolling strip on phones that keeps
the active section in view), and the active section's content. The search
matches section labels and `keywords`, ignoring case, accents and plurals;
Enter opens the first match and Escape clears the search before closing.
Sections sharing a `group` sit together, with a divider between groups.

Build sections from `SettingsGroup` (a titled block, optional `action`) and
`SettingsItem` (label and description on the left, the control on the right).
The sections every app has ship ready: `AccountSettings` (profile: photo, name,
e-mail; signing out stays in the user menu) and `ThemeSetting` (system / light /
dark, system by default). App-specific sections stay in the app, which decides
which sections a user sees and loads their data; the dialog renders `children`
for the active one. `useHashSection(prefix, keys?)` routes it through
`#<prefix>/<section>` (`hashchange` in, `history.replaceState` on switch and
close):

```tsx
'use client'

import {
  AccountSettings,
  SettingsDialog,
  SettingsGroup,
  SettingsItem,
  ThemeSetting,
  useHashSection,
  type SettingsAccount,
  type SettingsDialogSection,
} from '@cbrl/design'
import { CircleUser, CreditCard, Palette } from 'lucide-react'

type Key = 'conta' | 'aparencia' | 'cobranca'
const SECTIONS: readonly SettingsDialogSection<Key>[] = [
  { key: 'conta', label: 'Conta', icon: CircleUser, group: 'conta', keywords: ['perfil'] },
  { key: 'aparencia', label: 'Aparência', icon: Palette, group: 'app', keywords: ['tema'] },
  { key: 'cobranca', label: 'Cobrança', icon: CreditCard, group: 'produto' },
]

export function SettingsModal({ account }: { account: SettingsAccount }) {
  const { section, open, close } = useHashSection<Key>('configuracoes', [
    'conta',
    'aparencia',
    'cobranca',
  ])
  return (
    <SettingsDialog
      open={section !== null}
      onOpenChange={(next) => !next && close()}
      sections={SECTIONS}
      value={section ?? 'conta'}
      onValueChange={open}
    >
      {section === 'conta' && <AccountSettings account={account} />}
      {section === 'aparencia' && (
        <SettingsGroup title="Geral">
          <SettingsItem label="Tema">
            <ThemeSetting />
          </SettingsItem>
        </SettingsGroup>
      )}
      {section === 'cobranca' && <BillingPanel />}
    </SettingsDialog>
  )
}
// Anywhere: <a href="#configuracoes/cobranca">Cobrança</a>
```

Rows: `SettingsItem` puts the label (a real `<label>` with `htmlFor`) and an
optional description on the left and the control on the right, with inputs
and select triggers at the standard compact width; `layout="stacked"` puts a
large control (a textarea) under the label. For a variable set of rows (units,
rules) give the group a `listLabel` and render `SettingsItem as="li"`; an empty
group shows `SettingsEmpty`. Small actions go in the group's `action`, never as
big buttons at the end. Fields that save themselves (no "Salvar" button) use `useAutosaveForm({ submit,
successMessage, onSaved })`: spread `formProps` on the `<form>`; text fields
(uncontrolled, with `defaultValue`) save on blur or Enter and Escape undoes;
selects, switches and pickers call `saveSoon()` after changing. A value set
by a picker goes in a hidden input controlled by state (`value={state}`), then
`saveSoon()` — an uncontrolled hidden input is reset by React's re-render
before the save reads it. Pass the router's refresh as `onSaved` when the
page must reload its data.

Account menus composed by apps start with
`DropdownMenuAccountHeader` (the `UserMenu` header) and use `USER_MENU_WIDTH`.

Texts default to pt-BR; override them with `labels` (`title`, `nav`, `search`,
`searchPlaceholder`, `clearSearch`, `noResults`) on the dialog, and `labels` on
`AccountSettings` and `ThemeSetting`.

Next.js App Router: a fragment-only navigation (plain `<a href="#…">`, a typed
URL) bypasses the router, whose history sync then rewrites the URL without the
hash and would close the dialog at once. The hook re-states the URL through
`history.replaceState` on `hashchange` (keeping `history.state`, also in
`open`/`close`) so the router adopts it; outside Next this is a no-op.

On phones the dialog is a full-screen sheet, as in the Claude iOS app: its home
lists the sections in inset cards, one per `group` (the group is the card's
heading), each row with icon, label and chevron; a row pushes its section with
a round back button, and every opening starts at the list. Two optional props
feed that home:

```tsx
<SettingsDialog
  sections={SECTIONS}
  // Identity card on top; `section` makes it open the profile.
  account={{ name, secondary: `${email} · Free`, avatarUrl, section: 'conta' }}
  // The round (i) in the header: version, policies, then support.
  about={{
    version: `Fluxi v${version} (${commit})`,
    links: [
      { label: 'Termos de uso', href: '/termos' },
      { label: 'Política de privacidade', href: '/privacidade' },
      { label: 'Licenças', href: '/licencas', kind: 'document' },
    ],
    support: [{ label: 'Ajuda e suporte', href: 'https://…' }],
  }}
/>
```

Three more phone-only props complete the Claude home:

- `workspaces` — `{ items, current, onSelect, onAdd?, addLabel? }`: the
  switcher card on top (avatar on the current one, a check, "Adicionar…"); it
  takes the place of the `account` card.
- `appearance` — the Claro / Escuro / Sistema tiles at the end of the home
  (next-themes). Pass the key of the app's own appearance section instead of
  `true` to drop that section there.
- `signOut` — `{ onSelect, label? }`: "Sair" as the last row. With the account
  opening the settings directly, this is where signing out lives on phones.

`SettingsGroup` turns into a card and `SettingsItem` into a 56px row with a
17px label there too, so a section's content needs no phone-specific code.

`WorkspacePicker` is the first-run choice ("Escolha uma organização"): brand on
top, a large title and one card of workspaces (icon, kind over the name), an
optional footer link; full screen, clear of the safe areas.

Uncontrolled use: `defaultOpen`/`defaultValue`. Slots: `settings-dialog`,
`settings-dialog-nav`, `settings-dialog-content`, `settings-group`,
`settings-item`.

### Forms (react-hook-form)

`@cbrl/design/form` ships shadcn's `Form`, `FormField`, `FormItem`, `FormLabel`,
`FormControl`, `FormDescription`, `FormMessage` and `useFormField`. It needs the
optional peer `react-hook-form ^7.55`; the root entry never imports it.

```tsx
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@cbrl/design/form'
```

## Compatibility contract

Breaking changes ship only as major versions (minor while `0.x`). The public
contract is:

- **Exports** of the package entry (guarded by a surface snapshot test).
- **`data-slot` attributes**: apps target them to restyle components.
- **`cva` default variants**: changing a default restyles every app.
- **Props**: new props are optional and default to the current behavior.

## Development

New components come from the shadcn CLI and must import Radix primitives from
`radix-ui`. Each component ships with a render test and an axe check
(`expectNoA11yViolations` from `@cbrl/testing/a11y`). `pnpm check:package` also
verifies that every `'use client'` module keeps its directive in `dist/`.

`src/shadcn.css` is vendored from shadcn (MIT) so consumers don't install the CLI.
