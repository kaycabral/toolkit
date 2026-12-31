# @cbrl/design

## 0.76.0

### Minor Changes

- [#355](https://github.com/kaycabral/toolkit/pull/355) [`e34f8e4`](https://github.com/kaycabral/toolkit/commit/e34f8e45f59796f7f484754ec3d8e9b96335df07) Thanks [@kaycabral](https://github.com/kaycabral)! - `StatCard` takes `info` (how the number is worked out, behind an "i") and `action` (a control in its corner); `InfoHint` is the "i" for any title. Phones: larger screen titles in the app bar; a `ToolbarSearch` that is a mode of the screen (`onClose`) takes the app bar's place at the top, and no longer has `actions`. A `Table` no longer holds the page's scroll when a finger goes down over it.

## 0.75.0

### Minor Changes

- [#353](https://github.com/kaycabral/toolkit/pull/353) [`7e0613f`](https://github.com/kaycabral/toolkit/commit/7e0613f06b34f431a0348fcb091f78c22076be28) Thanks [@kaycabral](https://github.com/kaycabral)! - `BottomActions`: a screen's tools as one pill at the bottom centre on phones. `FloatingAction` takes `size="icon"`. `ToolbarSearch` can be a mode of the screen (`onClose`, `focusOnOpen`, `actions`).

## 0.74.1

### Patch Changes

- [#351](https://github.com/kaycabral/toolkit/pull/351) [`4b10e9e`](https://github.com/kaycabral/toolkit/commit/4b10e9edfb48c620e967b199b9ab7015420e4f8f) Thanks [@kaycabral](https://github.com/kaycabral)! - Phones: a settings section opens at its top even when the list was scrolled, and the list comes back where it was left.

## 0.74.0

### Minor Changes

- [#349](https://github.com/kaycabral/toolkit/pull/349) [`f79a60f`](https://github.com/kaycabral/toolkit/commit/f79a60f7195189d66c2aaa86f4bea38dcb73263d) Thanks [@kaycabral](https://github.com/kaycabral)! - Select options with an icon keep it beside the text, on one line. A long name in the settings truncates instead of widening the section.

## 0.73.0

### Minor Changes

- [#347](https://github.com/kaycabral/toolkit/pull/347) [`874853e`](https://github.com/kaycabral/toolkit/commit/874853ecbed786ddda94850612e91f687c5fa18d) Thanks [@kaycabral](https://github.com/kaycabral)! - Settings on phones: the lit ✓ keeps its fill inside the app bar pill, and an icon or color picker goes under its label. A group's title truncates before its action shrinks.

## 0.72.0

### Minor Changes

- [#345](https://github.com/kaycabral/toolkit/pull/345) [`0670945`](https://github.com/kaycabral/toolkit/commit/06709452ce4df2a597988946a63d908b413b7d60) Thanks [@kaycabral](https://github.com/kaycabral)! - Three deeper data colors, `data-11` (brown), `data-12` (wine) and `data-13` (plum), for lists of things that outgrow the ten hues.

## 0.71.0

### Minor Changes

- [#343](https://github.com/kaycabral/toolkit/pull/343) [`c022e87`](https://github.com/kaycabral/toolkit/commit/c022e877ec40ae2f1a13a60bee1be34f002c7173) Thanks [@kaycabral](https://github.com/kaycabral)! - `FloatingAction`, the phone search bar and the install banner sit lower on phones with a home indicator, 28pt from the edge as in Apple's apps. New `--safe-bottom` and `bottom-safe` for the actions an app floats beside them.

## 0.70.0

### Minor Changes

- [#341](https://github.com/kaycabral/toolkit/pull/341) [`f2512fd`](https://github.com/kaycabral/toolkit/commit/f2512fd1d78042d6261bbd065abd352d26cbd3a7) Thanks [@kaycabral](https://github.com/kaycabral)! - On phones a `Select` opens as the same card as a menu (44px rows, the check on the left, at most 60% of the screen), and the `destructiveAction` of a `CreateDialog` is a red row after the form instead of a trash icon in the bar (`phoneLabel` names it there).

## 0.69.0

### Minor Changes

- [#339](https://github.com/kaycabral/toolkit/pull/339) [`7f3b4ca`](https://github.com/kaycabral/toolkit/commit/7f3b4caab28a8845472204baa0342cdc53436480) Thanks [@kaycabral](https://github.com/kaycabral)! - `CreateDialog`: `reading` shows what exists already, with "Editar" in the submit's place, and `onCancel` takes ✕ / Cancelar back to it. `SelectTrigger variant="plain"`: the value alone, for the right side of a list row.

## 0.68.1

### Patch Changes

- [#337](https://github.com/kaycabral/toolkit/pull/337) [`c06d1a7`](https://github.com/kaycabral/toolkit/commit/c06d1a709d71031b2723778e7eda97ab6d8e0066) Thanks [@kaycabral](https://github.com/kaycabral)! - `PageHeaderSkeleton`'s `action` keeps the row the actions now have under the title, empty, so the page does not move down when they load.

## 0.68.0

### Minor Changes

- [#335](https://github.com/kaycabral/toolkit/pull/335) [`44aadca`](https://github.com/kaycabral/toolkit/commit/44aadcabb9e0e389677aaf5b579aa71dbc349672) Thanks [@kaycabral](https://github.com/kaycabral)! - `PageHeader` always lays out the same two rows on desktop: the title, then the tabs and every action right under it, with no margin between them. A page with only actions or a create action no longer puts them beside the title.

## 0.67.4

### Patch Changes

- [#333](https://github.com/kaycabral/toolkit/pull/333) [`e6dee72`](https://github.com/kaycabral/toolkit/commit/e6dee722a55a14894650dd75046ddb573070d5e9) Thanks [@kaycabral](https://github.com/kaycabral)! - Phone sheets (`CreateDialog`, settings) rise from the bottom again instead of coming in diagonally.

## 0.67.3

### Patch Changes

- [#331](https://github.com/kaycabral/toolkit/pull/331) [`540f8f1`](https://github.com/kaycabral/toolkit/commit/540f8f1ac958f22b86ceb8b14a9f03fad00722cb) Thanks [@kaycabral](https://github.com/kaycabral)! - `SelectTrigger` and `DropdownMenuTrigger` no longer open with the mouse inside a disabled `<fieldset>`.

## 0.67.2

### Patch Changes

- [#321](https://github.com/kaycabral/toolkit/pull/321) [`e75481c`](https://github.com/kaycabral/toolkit/commit/e75481c9373f7d50bca708088a9ccac5af4644be) Thanks [@kaycabral](https://github.com/kaycabral)! - `FloatingAction` leaves the document while React keeps its route hidden (`<Activity>`), so an `EmptyState` reached from a page with a create action no longer loses its own pill on phones. Inside `AppShell` the pill is now anchored to the shell, out of the scroller, and the `InstallApp` banner sits above it instead of covering it.

## 0.67.1

### Patch Changes

- [#319](https://github.com/kaycabral/toolkit/pull/319) [`daaedba`](https://github.com/kaycabral/toolkit/commit/daaedba39f5967d4a4e3e4ac279639199d934ba2) Thanks [@kaycabral](https://github.com/kaycabral)! - One rhythm on every app page: sidebar rows keep the same gap across group borders, a `List` with a `PageHeader` starts its content 24px below it like `Main`, and a nav row's trailing icon gives its place to the row's "+" while it is revealed.

## 0.67.0

### Minor Changes

- [#317](https://github.com/kaycabral/toolkit/pull/317) [`02de32a`](https://github.com/kaycabral/toolkit/commit/02de32ad877a309785ec3760303847a41d64aacf) Thanks [@kaycabral](https://github.com/kaycabral)! - New-version toast, shared by every app: `NewVersionNotice` (`@cbrl/design`) tells that a newer build was deployed while the page was open and offers to reload it, asking `versionRoute` (`@cbrl/next/server`) which build is being served.

## 0.66.3

### Patch Changes

- [#315](https://github.com/kaycabral/toolkit/pull/315) [`54c28b0`](https://github.com/kaycabral/toolkit/commit/54c28b08e7f90694988ab8e76e1a7f6911295222) Thanks [@kaycabral](https://github.com/kaycabral)! - `CommandInput` shows the typed text in the foreground color: its `text-input` size class was also the color of input borders, which left the text almost invisible.

## 0.66.2

### Patch Changes

- [#309](https://github.com/kaycabral/toolkit/pull/309) [`723ffc8`](https://github.com/kaycabral/toolkit/commit/723ffc8d7cf688bd20b1956dfa6476c47a9c1d31) Thanks [@kaycabral](https://github.com/kaycabral)! - `ToolbarSearch` no longer drops a space typed after the debounced search fires.

## 0.66.1

### Patch Changes

- [#306](https://github.com/kaycabral/toolkit/pull/306) [`58e3344`](https://github.com/kaycabral/toolkit/commit/58e33441adbbacfc64ac13654825a88f3300a1ea) Thanks [@kaycabral](https://github.com/kaycabral)! - `AppBarActions` leaves the phone app bar while React keeps its route hidden (`<Activity>`), so navigating to a page without actions (an empty state) no longer leaves a blank pill. Reverts the CSS-only attempt of 0.66.0, whose class Tailwind could not pick up.

## 0.66.0

### Minor Changes

- [#304](https://github.com/kaycabral/toolkit/pull/304) [`cd69288`](https://github.com/kaycabral/toolkit/commit/cd69288f84e26ccaeccdfa07ea0c6aaeb56a1c52) Thanks [@kaycabral](https://github.com/kaycabral)! - The phone app bar's action pill hides when it holds only actions of a route React keeps hidden (`<Activity>`), so a page with no actions no longer shows a blank pill. `PageHeaderSkeleton` no longer draws a placeholder for the create action: `action` and `actionWidth` are deprecated and ignored.

## 0.65.0

### Minor Changes

- [#302](https://github.com/kaycabral/toolkit/pull/302) [`178fe91`](https://github.com/kaycabral/toolkit/commit/178fe91e2134fd5c37238453cb1f74f91efcaca4) Thanks [@kaycabral](https://github.com/kaycabral)! - `ListSkeleton` gains `leading="avatar"`: a round avatar placeholder instead of the square media tile, for lists whose rows lead with an `Avatar`.

## 0.64.0

### Minor Changes

- [#299](https://github.com/kaycabral/toolkit/pull/299) [`1d16dee`](https://github.com/kaycabral/toolkit/commit/1d16dee89e304fc95296babf79f05fb14916d990) Thanks [@kaycabral](https://github.com/kaycabral)! - Add `SettingsBlock` (a form or notice inside a `SettingsGroup`, spaced like a row) and `SettingsStack` (groups nested in a tab keep the dialog's gap); the phone search button is always the first in the app bar's pill; `PageToolbar` no longer renders an empty start side (no stray gap beside a lone action).

## 0.63.0

### Minor Changes

- [#296](https://github.com/kaycabral/toolkit/pull/296) [`fc78f64`](https://github.com/kaycabral/toolkit/commit/fc78f6413e8fe2733f02f7b8c44ea764889afd5a) Thanks [@kaycabral](https://github.com/kaycabral)! - `Dropzone` takes a `name`: the hidden input keeps the accepted files so a surrounding form (server action, `FormData`) submits them.

## 0.62.0

### Minor Changes

- [#294](https://github.com/kaycabral/toolkit/pull/294) [`9fab827`](https://github.com/kaycabral/toolkit/commit/9fab827b493b374ac3e535d3d24c9da693389539) Thanks [@kaycabral](https://github.com/kaycabral)! - Phone chrome follows the current Claude iOS app: the app bar's page actions share one pill (`AppBarSlot`), `ToolbarSearch` becomes a magnifier in that pill that opens the search field pinned above the keyboard, tooltips never open on touch screens, and `PageHeader` no longer centers its tabs row vertically above an empty state on phones.

## 0.61.0

### Minor Changes

- [#291](https://github.com/kaycabral/toolkit/pull/291) [`b58aa87`](https://github.com/kaycabral/toolkit/commit/b58aa870bb5a9af7be5a76f14639a67e35af5b33) Thanks [@kaycabral](https://github.com/kaycabral)! - Add `FieldInfo` and the `info` prop on `FieldLabel` (and `info` on `SettingsItem`: static field explanation behind an accessible info popover, wired via aria-describedby) and `PasswordInput` (password field with a show/hide eye toggle).

## 0.60.1

### Patch Changes

- [#280](https://github.com/kaycabral/toolkit/pull/280) [`f9c74a3`](https://github.com/kaycabral/toolkit/commit/f9c74a3af5ad1331472574adf6c761926e0ce6a7) Thanks [@kaycabral](https://github.com/kaycabral)! - `ModeSwitch` matches Claude's Chat | Code toggle: 30px `rounded-lg` track, 34×26px segments with 16px icons, and a hairline border on the active thumb.

## 0.60.0

### Minor Changes

- [#277](https://github.com/kaycabral/toolkit/pull/277) [`bd1d51d`](https://github.com/kaycabral/toolkit/commit/bd1d51d8060f8635d948443bb7d69e33e1203383) Thanks [@kaycabral](https://github.com/kaycabral)! - Add `ModeSwitch`, a compact icon-only segmented control (Claude's "Chat | Code" toggle), and the `AppShell` `modeSwitch` prop that places it on top of the sidebar: in the toolbar row at the sidebar's right edge on desktop (open or peeking), in the sidebar header with `collapsible="icon"`, and at the right of the phone drawer's top row.

- [#278](https://github.com/kaycabral/toolkit/pull/278) [`964b4cb`](https://github.com/kaycabral/toolkit/commit/964b4cba604e0fa8c3da2777aa061fbe8c28508f) Thanks [@kaycabral](https://github.com/kaycabral)! - Tooltips share one Claude-style look: new `--tooltip`/`--tooltip-foreground` tokens (inverted on light, the `[#303030](https://github.com/kaycabral/toolkit/issues/303030)` gray surface on dark), compact 13px text, and an arrow that matches the surface. The sidebar row tooltips drop their own override.

## 0.59.6

### Patch Changes

- [#275](https://github.com/kaycabral/toolkit/pull/275) [`80f9461`](https://github.com/kaycabral/toolkit/commit/80f94610454826d249621a5fc4815899c0126375) Thanks [@kaycabral](https://github.com/kaycabral)! - Phone chrome never touches the top edge: `--safe-top` = max(safe-area inset, 1rem), so in a browser without status bar the header keeps the spacing step; on iOS with a status bar nothing changes.

## 0.59.5

### Patch Changes

- [#273](https://github.com/kaycabral/toolkit/pull/273) [`d325683`](https://github.com/kaycabral/toolkit/commit/d3256832af3bd33c8fc553ac5e1075568bb5b074) Thanks [@kaycabral](https://github.com/kaycabral)! - ThemeProvider keeps the `theme-color` metas (phone status bar) on the theme picked in the app, not only the system one: iOS no longer keeps the old color until the app reopens.

## 0.59.4

### Patch Changes

- [#271](https://github.com/kaycabral/toolkit/pull/271) [`31cfb45`](https://github.com/kaycabral/toolkit/commit/31cfb45572480fac1a087b1283405012e437ffb4) Thanks [@kaycabral](https://github.com/kaycabral)! - Command (⌘K palette) finds items ignoring accents and case ("configuracoes" finds "Configurações"); `normalizeSearch` is exported for app searches.

## 0.59.3

### Patch Changes

- [#269](https://github.com/kaycabral/toolkit/pull/269) [`2c01924`](https://github.com/kaycabral/toolkit/commit/2c0192460a2e044766e415979b420e68e59da5e2) Thanks [@kaycabral](https://github.com/kaycabral)! - List: a hovered row hides its divider and the one above it, so the edge-to-edge hover no longer looks cut short by an inset hairline.

## 0.59.2

### Patch Changes

- [#267](https://github.com/kaycabral/toolkit/pull/267) [`178e040`](https://github.com/kaycabral/toolkit/commit/178e040eca2148781b8e71ffc517afe41ac7c9d6) Thanks [@kaycabral](https://github.com/kaycabral)! - List: the meta column now appears from `md`, the same breakpoint where rows leave the phone layout, so a narrow desktop window no longer shows it beside the stacked phone row.

- [#267](https://github.com/kaycabral/toolkit/pull/267) [`178e040`](https://github.com/kaycabral/toolkit/commit/178e040eca2148781b8e71ffc517afe41ac7c9d6) Thanks [@kaycabral](https://github.com/kaycabral)! - List: with `stackTrailing`, phones put the value right-aligned on the description's last line instead of a line of its own, so the row doesn't grow a line for it.

- [#267](https://github.com/kaycabral/toolkit/pull/267) [`178e040`](https://github.com/kaycabral/toolkit/commit/178e040eca2148781b8e71ffc517afe41ac7c9d6) Thanks [@kaycabral](https://github.com/kaycabral)! - List: section headings (e.g. days) stick to the top while their rows scroll under them; the bordered frame clips with `overflow-clip` so they can.

## 0.59.1

### Patch Changes

- [#265](https://github.com/kaycabral/toolkit/pull/265) [`8e530e5`](https://github.com/kaycabral/toolkit/commit/8e530e59567f0607f6ff92af0df4a940ef1e5f65) Thanks [@kaycabral](https://github.com/kaycabral)! - Select: a long picked label truncates instead of widening the trigger past its container (the trigger may shrink, runs of text in an item become a truncating span, icons keep their size, and the content never grows past the viewport). List: a row's `tint` is a square band (no radius) that bleeds evenly on phones, also on whole-row buttons. FilterMenu: after unchecking the "all" row, picking one option no longer flashes every box checked while the app applies the change.

## 0.59.0

### Minor Changes

- [#263](https://github.com/kaycabral/toolkit/pull/263) [`e99741f`](https://github.com/kaycabral/toolkit/commit/e99741fe8878b260517fa16cb92cfa713ed2aff3) Thanks [@kaycabral](https://github.com/kaycabral)! - List: `section` groups consecutive items under a heading (e.g. a day); `stackTrailing` moves a row's value to its own right-aligned line under the description on phones; tinted rows bleed past the content edge on phones so tinted and plain rows stay aligned.

## 0.58.0

### Minor Changes

- [#258](https://github.com/kaycabral/toolkit/pull/258) [`3f9d3a0`](https://github.com/kaycabral/toolkit/commit/3f9d3a0ccf2c564da5745758bbd7aa44363371ee) Thanks [@kaycabral](https://github.com/kaycabral)! - FilterMenu multi-select: `allLabel` adds an "all" row where `[]` reads as every box checked (uncheck one for "all but", uncheck "all" then pick one for "only"), option `group` headings, and an `except` label ("Todos menos Itaú"). List rows: `tint` (a soft per-row background) and `onClick` together with `actions` (the row button becomes a layer under the quick actions).

## 0.57.0

### Minor Changes

- [#257](https://github.com/kaycabral/toolkit/pull/257) [`568923f`](https://github.com/kaycabral/toolkit/commit/568923f7d3b2e3f0764fa1e6f6b29120e2e707ce) Thanks [@kaycabral](https://github.com/kaycabral)! - `CommandShortcut` no longer renders on phones and shows only while its row is hovered on desktop. `DrawerAccountButton` drops its chevron by default (`chevron` opts back in).

## 0.56.0

### Minor Changes

- [#255](https://github.com/kaycabral/toolkit/pull/255) [`8e411c6`](https://github.com/kaycabral/toolkit/commit/8e411c61e72deb0747547e803b2b95ed062bc008) Thanks [@kaycabral](https://github.com/kaycabral)! - CreateDialog: new `destructiveAction` ("Excluir" in an edit dialog) — a red text button at the start of the footer on larger screens, a red trash icon before the ✓ on phones.

## 0.55.0

### Minor Changes

- [#253](https://github.com/kaycabral/toolkit/pull/253) [`f4dadef`](https://github.com/kaycabral/toolkit/commit/f4dadef14d0ebb375abed9d94635edaa68413976) Thanks [@kaycabral](https://github.com/kaycabral)! - New `MonthPicker`: pt-BR month field ("março de 2026") opening a year with its twelve months, `YYYY-MM` values like `<input type="month">`, `min`/`max`, `name` for forms and an "Este mês" shortcut; plus `formatMonthLabel`.

### Patch Changes

- [#253](https://github.com/kaycabral/toolkit/pull/253) [`f4dadef`](https://github.com/kaycabral/toolkit/commit/f4dadef14d0ebb375abed9d94635edaa68413976) Thanks [@kaycabral](https://github.com/kaycabral)! - SheetBar: with `actions`, the title takes the room between the leading button and the icons instead of sliding under them ("Editar transação" was cut by the delete/duplicate icons on phones).

- [#253](https://github.com/kaycabral/toolkit/pull/253) [`f4dadef`](https://github.com/kaycabral/toolkit/commit/f4dadef14d0ebb375abed9d94635edaa68413976) Thanks [@kaycabral](https://github.com/kaycabral)! - StatCard: the `hint` renders in a `div`, so block content (lists, rows) is valid there.

## 0.54.0

### Minor Changes

- [#251](https://github.com/kaycabral/toolkit/pull/251) [`33fe10e`](https://github.com/kaycabral/toolkit/commit/33fe10eb4c62e069b3fddd4de6c27bad39ca99d8) Thanks [@kaycabral](https://github.com/kaycabral)! - Banner: new `icon` prop draws a leading icon sized and tinted by the tone (children icons inside the content were never styled).

- [#251](https://github.com/kaycabral/toolkit/pull/251) [`33fe10e`](https://github.com/kaycabral/toolkit/commit/33fe10eb4c62e069b3fddd4de6c27bad39ca99d8) Thanks [@kaycabral](https://github.com/kaycabral)! - AppShell: new `DrawerAccountButton` — the wide account card (avatar, two lines, chevron) for `drawerFooter` on phones; closes the drawer and runs `onOpen`.

- [#251](https://github.com/kaycabral/toolkit/pull/251) [`33fe10e`](https://github.com/kaycabral/toolkit/commit/33fe10eb4c62e069b3fddd4de6c27bad39ca99d8) Thanks [@kaycabral](https://github.com/kaycabral)! - Dropzone: new `DropzonePreviews`/`DropzonePreview` — a grid of square thumbnails with a round remove ✕ and a pending (uploading) state.

- [#251](https://github.com/kaycabral/toolkit/pull/251) [`33fe10e`](https://github.com/kaycabral/toolkit/commit/33fe10eb4c62e069b3fddd4de6c27bad39ca99d8) Thanks [@kaycabral](https://github.com/kaycabral)! - EmptyState: without `actionPlacement`, the phone floating pill is used only for a creation ("Criar…", "Adicionar…", "Novo…" or an action with its own `icon`) and never inside a card or dialog; "Tentar de novo" and the like stay inline. An explicit `actionPlacement` still wins.

- [#251](https://github.com/kaycabral/toolkit/pull/251) [`33fe10e`](https://github.com/kaycabral/toolkit/commit/33fe10eb4c62e069b3fddd4de6c27bad39ca99d8) Thanks [@kaycabral](https://github.com/kaycabral)! - PageHeaderSkeleton: accepts the real `title` (and `titleSize`) and reserves the create action with `action`, so the header does not flash or jump on load.

### Patch Changes

- [#251](https://github.com/kaycabral/toolkit/pull/251) [`33fe10e`](https://github.com/kaycabral/toolkit/commit/33fe10eb4c62e069b3fddd4de6c27bad39ca99d8) Thanks [@kaycabral](https://github.com/kaycabral)! - Card: `CardAction` drops below the title and description when the header is narrower than 24rem (phones), instead of squeezing the title.

- [#251](https://github.com/kaycabral/toolkit/pull/251) [`33fe10e`](https://github.com/kaycabral/toolkit/commit/33fe10eb4c62e069b3fddd4de6c27bad39ca99d8) Thanks [@kaycabral](https://github.com/kaycabral)! - Form: `FormControl` and `FormLabel` no longer overwrite the child's `data-slot` (they mark it with `data-form-control`/`data-form-label`), so CreateDialog's phone pill fields and labels reach react-hook-form fields too.

- [#251](https://github.com/kaycabral/toolkit/pull/251) [`33fe10e`](https://github.com/kaycabral/toolkit/commit/33fe10eb4c62e069b3fddd4de6c27bad39ca99d8) Thanks [@kaycabral](https://github.com/kaycabral)! - PageHeader: with no tabs or toolbar, the actions and the create button sit at the end of the title row on desktop instead of alone on a row under it (Claude keeps the button on the tabs/search row when there is one).

## 0.53.1

### Patch Changes

- [#249](https://github.com/kaycabral/toolkit/pull/249) [`1a96c2e`](https://github.com/kaycabral/toolkit/commit/1a96c2e37341795f6a242b4441b121fe110b0031) Thanks [@kaycabral](https://github.com/kaycabral)! - `SearchInput` (and so `ToolbarSearch`) sets `autoComplete="off"`: the browser no longer suggests past searches over a list filter. Callers can still pass `autoComplete`.

## 0.53.0

### Minor Changes

- [#247](https://github.com/kaycabral/toolkit/pull/247) [`7e6df0a`](https://github.com/kaycabral/toolkit/commit/7e6df0aca9c55e73f47d1d50f684286c9fd631d3) Thanks [@kaycabral](https://github.com/kaycabral)! - Claude-style sidebar rows and list details: `--nav-row-hover`/`--nav-row-selected` tokens drive sidebar row fills (hover, selected, selected + hover layered); shortcut hints in sidebar rows show only on hover or focus; `NavItem.rowActions` adds a "+" at the end of a desktop row (one action runs, several open a menu); `TooltipContent` takes `arrow={false}`; line tabs keep the text color on hover and show a muted underline; vertical `Field` puts 8px between label and control; `List` takes `keepHeaderWhenEmpty`.

## 0.52.0

### Minor Changes

- [#245](https://github.com/kaycabral/toolkit/pull/245) [`1365961`](https://github.com/kaycabral/toolkit/commit/1365961c9530389095fe0e460b1b48ddadabf009) Thanks [@kaycabral](https://github.com/kaycabral)! - AppShell on phones: search becomes a round magnifier right of the app name on top of the drawer (no list row) and a new `appName` prop shows the app name on top of the drawer, linking home. CommandDialog on phones opens as a full sheet with the search pill and a round ✕ on its right.
  
  EmptyState gets `actionPlacement="inline"` to keep the action button in place on phones too (no floating pill).

## 0.51.0

### Minor Changes

- [#241](https://github.com/kaycabral/toolkit/pull/241) [`6f220dc`](https://github.com/kaycabral/toolkit/commit/6f220dc8a9249bcb2a30d67820313a382a942319) Thanks [@kaycabral](https://github.com/kaycabral)! - SettingsDialog account card: `nameStatus` slot beside the name.

- [#241](https://github.com/kaycabral/toolkit/pull/241) [`6f220dc`](https://github.com/kaycabral/toolkit/commit/6f220dc8a9249bcb2a30d67820313a382a942319) Thanks [@kaycabral](https://github.com/kaycabral)! - `SettingsDialog` `context`: on phones, a second card under `account` for the current workspace (e.g. business · unit), opening its section. Cards take `shape`, `colorSeed` and a `status` (e.g. a dot) after the second line.

- [#241](https://github.com/kaycabral/toolkit/pull/241) [`6f220dc`](https://github.com/kaycabral/toolkit/commit/6f220dc8a9249bcb2a30d67820313a382a942319) Thanks [@kaycabral](https://github.com/kaycabral)! - `SettingsDialogSection.homeHidden`: on phones the section stays out of the home list and is reached from the `account` card (e.g. a workspace/unit switcher).

- [#241](https://github.com/kaycabral/toolkit/pull/241) [`6f220dc`](https://github.com/kaycabral/toolkit/commit/6f220dc8a9249bcb2a30d67820313a382a942319) Thanks [@kaycabral](https://github.com/kaycabral)! - `DropdownMenuSubContent` opens with a small gap from the parent menu (`sideOffset` 8, first row level with the trigger), as in the Claude app — filters and account menus included. The phone settings' `account` card shows a chevron when it opens a section.

## 0.50.1

### Patch Changes

- [#242](https://github.com/kaycabral/toolkit/pull/242) [`4702b0a`](https://github.com/kaycabral/toolkit/commit/4702b0a7fd11cece51d768baf960b86d8671be05) Thanks [@kaycabral](https://github.com/kaycabral)! - Toasts stay tappable while a modal is open: the toaster no longer inherits the `pointer-events: none` an open dialog sets on the body, so a toast action (e.g. "Atualizar") works on the first tap.

## 0.50.0

### Minor Changes

- [#239](https://github.com/kaycabral/toolkit/pull/239) [`99f437f`](https://github.com/kaycabral/toolkit/commit/99f437fbada0ad60f849138e6d4392c33bb21f6b) Thanks [@kaycabral](https://github.com/kaycabral)! - `NavItem.trailingIcon`: a small marker after the label in the sidebar (e.g. a lock on a plan-gated page) while the page icon stays.

## 0.49.0

### Minor Changes

- [#234](https://github.com/kaycabral/toolkit/pull/234) [`a327fd6`](https://github.com/kaycabral/toolkit/commit/a327fd6853e3b96926f65b624983de0a57b2f5d3) Thanks [@kaycabral](https://github.com/kaycabral)! - AppShell: `drawerFooter` puts a wide trigger (e.g. a workspace switcher) in the phone drawer's footer row, instead of the round account avatar.

## 0.48.1

### Patch Changes

- [#232](https://github.com/kaycabral/toolkit/pull/232) [`279cdbe`](https://github.com/kaycabral/toolkit/commit/279cdbe512905a7c3ab21053a710470843d83ac8) Thanks [@kaycabral](https://github.com/kaycabral)! - `useMobileState` decides phone vs desktop by `matchMedia('(width < 48rem)')` alone — the exact complement of Tailwind's `md` the chrome's CSS uses — instead of `window.innerWidth`, so JS and CSS can no longer pick different layouts at the 768px threshold and leave the account menu unreachable. The jsdom `matchMedia` stub now evaluates viewport-width queries against `window.innerWidth`, so tests keep choosing a layout by setting `innerWidth`.

## 0.48.0

### Minor Changes

- [#227](https://github.com/kaycabral/toolkit/pull/227) [`375d5db`](https://github.com/kaycabral/toolkit/commit/375d5db4e4d4694826d04eff8872707c22596987) Thanks [@kaycabral](https://github.com/kaycabral)! - `CreateDialog` gains `steps` (a wizard: stepper under the title, Continuar/Voltar, ← and → on phones) and `dirty`/`discard` (asks before closing a form with unsaved input). `SheetBar` gains `onBack`/`backLabel` and `submitIcon`.

## 0.47.0

### Minor Changes

- [#225](https://github.com/kaycabral/toolkit/pull/225) [`9c6e867`](https://github.com/kaycabral/toolkit/commit/9c6e867f9739126d77cbedc470c44321332d44bd) Thanks [@kaycabral](https://github.com/kaycabral)! - `AppShell` gains a `notice` slot: an account-wide notice pinned to the top of the content, edge to edge above the scroller on tablets and desktops and right under the floating header on phones, so it never scrolls away. `Banner` gains a `bar` variant (no radius or side borders) for that slot.

## 0.46.0

### Minor Changes

- [#223](https://github.com/kaycabral/toolkit/pull/223) [`212b8c9`](https://github.com/kaycabral/toolkit/commit/212b8c9572e48731a67df897f79672ff6736f3c8) Thanks [@kaycabral](https://github.com/kaycabral)! - Add `SiteHeader`, `SiteBrand`, `SITE_CONTAINER` and `AuthLayout`: the public top bar and the whole sign-in page (header + split screen on the site container), so every app's login and public pages share one structure.

## 0.45.0

### Minor Changes

- [#221](https://github.com/kaycabral/toolkit/pull/221) [`46bf39a`](https://github.com/kaycabral/toolkit/commit/46bf39a53a13e5a47b7030ce87fcfe00e7530a2a) Thanks [@kaycabral](https://github.com/kaycabral)! - Add `AuthPanel`, `AuthCard` and `AuthLegalNotice`: the sign-in entry column (greeting, card with the sign-in options, legal fine print), shared by every app's login screen.

## 0.44.1

### Patch Changes

- [#219](https://github.com/kaycabral/toolkit/pull/219) [`e3c3211`](https://github.com/kaycabral/toolkit/commit/e3c32116b1c306d24e896f6d5189ee6aeb1c2bba) Thanks [@kaycabral](https://github.com/kaycabral)! - Toaster keeps toasts inside the safe area on mobile (`mobileOffset` with `env(safe-area-inset-*)`); desktop position is unchanged.

## 0.44.0

### Minor Changes

- [#217](https://github.com/kaycabral/toolkit/pull/217) [`6980d4b`](https://github.com/kaycabral/toolkit/commit/6980d4b3b8422d03b5c4b9d62b0210dc716321a5) Thanks [@kaycabral](https://github.com/kaycabral)! - List hides its header again when truly empty (the empty state owns the screen); the empty state's floating pill shows the create icon (`action.icon`, `Plus` by default), as the page header's

## 0.43.0

### Minor Changes

- [#215](https://github.com/kaycabral/toolkit/pull/215) [`8bb4995`](https://github.com/kaycabral/toolkit/commit/8bb4995e73100c927c5ad24c95cb7c962bf2db30) Thanks [@kaycabral](https://github.com/kaycabral)! - List keeps its header above a truly empty state; ListSkeleton rows match real row height; translucent sheet bars repaint after the theme is applied (iOS Safari)

## 0.42.0

### Minor Changes

- [#213](https://github.com/kaycabral/toolkit/pull/213) [`457928b`](https://github.com/kaycabral/toolkit/commit/457928bada8040db612a215874251e3520fa6e98) Thanks [@kaycabral](https://github.com/kaycabral)! - Mobile sheet dialogs slide up from the bottom edge

## 0.41.0

### Minor Changes

- [#211](https://github.com/kaycabral/toolkit/pull/211) [`8d2710f`](https://github.com/kaycabral/toolkit/commit/8d2710f150ef8326a5d03c24585febccd3cf6da8) Thanks [@kaycabral](https://github.com/kaycabral)! - Pending submits: `Button` gets `pending`/`pendingLabel` (spinner, disabled, `aria-busy`, width kept); new `Spinner`, `SubmitButton` (reads `useFormStatus`), `useSubmitGuard` and `pendingLabelFor`. `CreateDialog` accepts a promise from `onSubmit`, ignores re-submits while in flight and shows "Criando…" with an `aria-live` status; `SheetBar` (`submitPending`), `SheetDialogContent`/`RoutedEditorSheet` (`submit.pending`) and `AlertDialogAction` (`pending`) show the busy state.

## 0.40.0

### Minor Changes

- [#209](https://github.com/kaycabral/toolkit/pull/209) [`fe26ba7`](https://github.com/kaycabral/toolkit/commit/fe26ba7e3df0e61ceb91922131be8c0c46273844) Thanks [@kaycabral](https://github.com/kaycabral)! - Add `PullToRefresh`, a touch-only pull gesture that calls `onRefresh` from the nearest scroll container (or `scrollRef`) and shows a DS spinner while it runs.

## 0.39.0

### Minor Changes

- [#205](https://github.com/kaycabral/toolkit/pull/205) [`32ac8c7`](https://github.com/kaycabral/toolkit/commit/32ac8c77c0ba15691e669acc2745de8439ef0fc5) Thanks [@kaycabral](https://github.com/kaycabral)! - Phone consistency: an active `AppBarButton` (filter applied) takes the interactive blue instead of a dot, like the desktop filter button; a `PageHeader` without tabs draws no toolbar row on phones, so a lone filter (moved to the app bar) leaves no extra gap; the `PageToolbar` end side fills the row so a search field spans the screen; empty states center vertically in the rest of the screen (`AppShell` scroller, `Main`, `List` stretch on phones); an `EmptyState` action becomes the floating pill on phones, hidden when the page already floats its own create action.

## 0.38.1

### Patch Changes

- [#203](https://github.com/kaycabral/toolkit/pull/203) [`6459a31`](https://github.com/kaycabral/toolkit/commit/6459a317d8921925257471bbd28aa8bf099b17c0) Thanks [@kaycabral](https://github.com/kaycabral)! - `InstallApp`: shorter banner copy so the description fits on one line on phones and desktop.

## 0.38.0

### Minor Changes

- [#201](https://github.com/kaycabral/toolkit/pull/201) [`7aea7f4`](https://github.com/kaycabral/toolkit/commit/7aea7f4b94efedf4e7b3b54e06c8faf394cf3447) Thanks [@kaycabral](https://github.com/kaycabral)! - Add PWA install nudge: `useInstallPrompt` (captures `beforeinstallprompt`, detects iOS and Safari for macOS, knows when the app is already installed), `InstallApp` (floating banner with one-tap install or step-by-step instructions, "Agora não" snoozes it for 30 days) and `InstallAppMenuItem` for the account menu.

## 0.37.3

### Patch Changes

- [#199](https://github.com/kaycabral/toolkit/pull/199) [`ef780f2`](https://github.com/kaycabral/toolkit/commit/ef780f29e4062d8e9df36d6a5abdfee1acdfff95) Thanks [@kaycabral](https://github.com/kaycabral)! - AuthSplitScreen hides the media panel below `xl` instead of stacking it under the entry column, matching claude.ai.

## 0.37.2

### Patch Changes

- [#197](https://github.com/kaycabral/toolkit/pull/197) [`b07c5d1`](https://github.com/kaycabral/toolkit/commit/b07c5d15efd1d95ea1d975fed4b1588f6cd0a8f3) Thanks [@kaycabral](https://github.com/kaycabral)! - `AuthSplitScreen` takes `containerClassName` so the top bar and body match the app's marketing width.

## 0.37.1

### Patch Changes

- [#195](https://github.com/kaycabral/toolkit/pull/195) [`93600da`](https://github.com/kaycabral/toolkit/commit/93600da16d60efe36efb461f468a1cc9bc74c5fd) Thanks [@kaycabral](https://github.com/kaycabral)! - `AuthSplitScreen` follows claude.ai's breakpoints: panel hidden below `lg`, stacked under the form from `lg`, side by side from `xl`, in a 4:5 frame sized by the viewport height.

## 0.37.0

### Minor Changes

- [#193](https://github.com/kaycabral/toolkit/pull/193) [`87a1e07`](https://github.com/kaycabral/toolkit/commit/87a1e07a228a002c55724477890a93f0547c2a59) Thanks [@kaycabral](https://github.com/kaycabral)! - `AuthSplitScreen`: Claude-style layout — optional top bar (`brand`, `headerAction`), entry column up to `max-w-md`, and the visual as an inset rounded panel instead of a full-bleed half.

## 0.36.0

### Minor Changes

- [#191](https://github.com/kaycabral/toolkit/pull/191) [`2e31379`](https://github.com/kaycabral/toolkit/commit/2e31379844644c345b391a3ea97681d7ec1dcedb) Thanks [@kaycabral](https://github.com/kaycabral)! - Claude-style list chrome: `ToolbarSearch` (search icon that opens the field, debounce or Enter, X clears and closes) is the one search of the DS and drives `List` search; `PageHeader` actions move to the end of the toolbar row, label-only, and the header drops `description` (and `PageHeaderSkeleton` its `descriptionWidth`); `AppShell` hides group names and draws the nav as one list.

## 0.35.0

### Minor Changes

- [#189](https://github.com/kaycabral/toolkit/pull/189) [`bb4ee4c`](https://github.com/kaycabral/toolkit/commit/bb4ee4cccbd7f55f7d3fcb88665dfed7e960affd) Thanks [@kaycabral](https://github.com/kaycabral)! - Microsoft sign-in: `@cbrl/supabase/react` adds `useMicrosoftSignIn` (Supabase `azure` provider, `email` scope) and the shared `useOAuthSignIn`; `@cbrl/design` adds `MicrosoftIcon` for `SocialButton`.

## 0.34.1

### Patch Changes

- [#187](https://github.com/kaycabral/toolkit/pull/187) [`8effc0d`](https://github.com/kaycabral/toolkit/commit/8effc0d1212a2a872343e5d5307e9a73256acdb2) Thanks [@kaycabral](https://github.com/kaycabral)! - FilterMenu: the icon stays blue on hover while filtered; a filter's name never wraps, its value truncates instead.

## 0.34.0

### Minor Changes

- [`35d703d`](https://github.com/kaycabral/toolkit/commit/35d703d6cbcddec5b6c452f43f38ad43f9203fc1) Thanks [@kaycabral](https://github.com/kaycabral)! - EmptyState and FilterMenu after Claude.
  
  - EmptyState: no box (the `variant` prop is gone), line art, `muted` typography and a `secondary` button.
  - FilterMenu: icon-only trigger on larger screens that turns blue while filtered; `layout="submenu"` (default, side menus with the current value) or `layout="flat"` (labelled sections); new `kind: 'multi'` (checkboxes with counts) and `kind: 'toggle'` filters; "Limpar filtros" only while filtered; picking keeps the menu open. Phones unchanged.
  - DropdownMenu: `DropdownMenuSubTrigger` takes `value`; `DropdownMenuCheckboxItem` takes `indicator="checkbox"` and `meta`; the check stays blue on hover.
  - Checkbox exports `CHECKBOX` (its look, reused by menu items).
  - Dark `--accent` is one step over the popover, so menu hover shows.

## 0.33.1

### Patch Changes

- [#183](https://github.com/kaycabral/toolkit/pull/183) [`b6b6568`](https://github.com/kaycabral/toolkit/commit/b6b6568d2f09672b07b7c62b54f160622eec442c) Thanks [@kaycabral](https://github.com/kaycabral)! - `SwatchPicker`/`IconPicker`: clicking the already-selected option no longer calls `onValueChange` (regression from 0.32).

## 0.33.0

### Minor Changes

- [#179](https://github.com/kaycabral/toolkit/pull/179) [`f0eed85`](https://github.com/kaycabral/toolkit/commit/f0eed85239e3780b5e01832a77e991bc3955d408) Thanks [@kaycabral](https://github.com/kaycabral)! - `Dropzone` gains `inputLabel` (accessible name of the hidden input, for pages with several zones). `GroupedListItem` gains `render` to draw the row as the app's own link (keeps link semantics). Note for apps that pre-bundle `@cbrl/design` in Vitest: since 0.29 (`react-resizable-panels`), add `react/jsx-runtime` to the optimizer include.

- [#182](https://github.com/kaycabral/toolkit/pull/182) [`ded3f73`](https://github.com/kaycabral/toolkit/commit/ded3f736faaf41352e107523d48eb50c5ffd643e) Thanks [@kaycabral](https://github.com/kaycabral)! - `List`: `isFiltered` now also covers filters rendered outside the List (e.g. a `PageHeader` toolbar) — with no List toolbar it still shows `filteredEmpty` and keeps the `header`, instead of the create-first `empty`.

## 0.32.0

### Minor Changes

- [#177](https://github.com/kaycabral/toolkit/pull/177) [`421c333`](https://github.com/kaycabral/toolkit/commit/421c333748c3d41d0a621e51cc383238ee8e98dd) Thanks [@kaycabral](https://github.com/kaycabral)! - `SwatchPicker`/`IconPicker`: `columns` prop (fixed grid) and a generic value type (`onValueChange` receives the option's own typed value). `PageHeader` renders `description` in a `div`, so it can hold block content (e.g. a `<dl>` summary).

## 0.31.0

### Minor Changes

- [#172](https://github.com/kaycabral/toolkit/pull/172) [`a3d29cd`](https://github.com/kaycabral/toolkit/commit/a3d29cda14a1619a7a13bef1ba8cc0a59b5ab9b6) Thanks [@kaycabral](https://github.com/kaycabral)! - Add the categorical data palette (`--data-1` … `--data-10`, `bg-data-N`/`text-data-N`, `tokens.data1`…) and the `Dropzone` file upload area.
  
  **Breaking (pre-1.0):** the unused `--wa` / `--wa-foreground` tokens (`bg-wa`, `tokens.wa`) were removed. Third-party brand colors belong in the app's data module; for a WhatsApp CTA define the color in the app.

- [#175](https://github.com/kaycabral/toolkit/pull/175) [`337cbbb`](https://github.com/kaycabral/toolkit/commit/337cbbbbe3739399497e03712234029f14f79483) Thanks [@kaycabral](https://github.com/kaycabral)! - Add iOS phone building blocks: `MobileHeader`, `GroupedList`/`GroupedListItem`, `ActionSheet` and the pill `SearchInput`, plus the `rounded-group` (24pt) and `rounded-sheet` (28pt) radius tokens. Phone settings cards, sheets and popovers use them, settings rows are 52pt, the drawer is 80% wide and the dark phone sheet surfaces match the Claude iOS app ([#181818](https://github.com/kaycabral/toolkit/issues/181818) sheet, [#242424](https://github.com/kaycabral/toolkit/issues/242424) cards).

## 0.30.0

### Minor Changes

- [#170](https://github.com/kaycabral/toolkit/pull/170) [`9ebb1e2`](https://github.com/kaycabral/toolkit/commit/9ebb1e2379776be219f17221cb10724a50f11ae5) Thanks [@kaycabral](https://github.com/kaycabral)! - Add `SwatchPicker`/`IconPicker`, `Prose`, `CodeBlock` and `SocialButton`; menu checks use the interactive accent and submenu chevrons are muted.

## 0.29.0

### Minor Changes

- [#168](https://github.com/kaycabral/toolkit/pull/168) [`9978746`](https://github.com/kaycabral/toolkit/commit/997874651cbb61815a8c482035f11a18942b9923) Thanks [@kaycabral](https://github.com/kaycabral)! - Add `SplitView`/`SidePanel` (and shadcn `Resizable*`), `OnboardingDialog`/`SetupRow`, `DatePickerButton` and the `AppShell` `search` row ("Procurar" + shortcut hint).

## 0.28.0

### Minor Changes

- [#166](https://github.com/kaycabral/toolkit/pull/166) [`66c9b7c`](https://github.com/kaycabral/toolkit/commit/66c9b7c72a7bdd6bf089c65cef4c1b5ed206112f) Thanks [@kaycabral](https://github.com/kaycabral)! - Add Claude page patterns: `PageToolbar` (and `PageHeader` `titleSize`/`tabs`/`toolbar`), `CreateTiles`/`CreateTile`, `DetailHeader`, and `EmptyState` `illustration`/`variant`/`suggestions`.

## 0.27.0

### Minor Changes

- [#155](https://github.com/kaycabral/toolkit/pull/155) [`ab41169`](https://github.com/kaycabral/toolkit/commit/ab4116941f084c4685afced2b1700ad7bee5b081) Thanks [@kaycabral](https://github.com/kaycabral)! - Selection and links follow the `interactive` accent (as in Claude): `Button`/`Badge` `link` variants, checked `Checkbox` and `RadioGroup`, selected/range days in `Calendar` and `HighlightedTextarea` marks. `primary` stays for the main CTA. New `Typography` `section` variant (small h3 heading). `Banner` documents overriding `role` for non-announced content.

## 0.26.0

### Minor Changes

- [#153](https://github.com/kaycabral/toolkit/pull/153) [`44d7e52`](https://github.com/kaycabral/toolkit/commit/44d7e52a26f416fbdd94f5567673837af015a8f7) Thanks [@kaycabral](https://github.com/kaycabral)! - `--font-display` now resolves to the system sans (same as the UI) instead of the system serif; `pageTitle` and `hero` use `font-semibold`. Hierarchy comes from size and weight.

## 0.25.0

### Minor Changes

- [#151](https://github.com/kaycabral/toolkit/pull/151) [`b526759`](https://github.com/kaycabral/toolkit/commit/b5267592c65b42cdb90af03c2bf2f3c4875e8c18) Thanks [@kaycabral](https://github.com/kaycabral)! - `Typography` gains `title` (compact card/screen title, `h2`) and `hero` (large serif display for login greetings and hero empty states, `h1`).

## 0.24.0

### Minor Changes

- [#149](https://github.com/kaycabral/toolkit/pull/149) [`7fc3115`](https://github.com/kaycabral/toolkit/commit/7fc31154f08287e00e229d392b8530e3f288c502) Thanks [@kaycabral](https://github.com/kaycabral)! - `Typography` `pageTitle` now uses the system serif display (`font-display text-display`), matching Claude's page titles.

## 0.23.0

### Minor Changes

- [#147](https://github.com/kaycabral/toolkit/pull/147) [`16c516a`](https://github.com/kaycabral/toolkit/commit/16c516a78c70e7f562ad161540cfb1f45d94d2df) Thanks [@kaycabral](https://github.com/kaycabral)! - Patterns: `Command` family + `CommandDialog` (⌘K palette on cmdk, footer hints) and `useCommandShortcut`; `SortMenu` (radio + optional grouping toggle); `ViewToggle` (grid/list); `ItemCard` (icon or thumbnail, meta, actions, overlay link).

## 0.22.0

### Minor Changes

- [#145](https://github.com/kaycabral/toolkit/pull/145) [`d52238d`](https://github.com/kaycabral/toolkit/commit/d52238dec23739258e879e5e0c1b6e9406195783) Thanks [@kaycabral](https://github.com/kaycabral)! - New primitives: `Kbd`/`KbdGroup`, dismissible `Banner` (tones, action, ✕), `SegmentedControl` (single-choice, never empty, segmented tokens), `RadioCard`/`RadioCardGroup` and labelled `Divider`.

## 0.21.0

### Minor Changes

- [#143](https://github.com/kaycabral/toolkit/pull/143) [`a8e3ff2`](https://github.com/kaycabral/toolkit/commit/a8e3ff2a062f822b526fd14bf2bc723499a99751) Thanks [@kaycabral](https://github.com/kaycabral)! - Claude-referenced foundation tokens: three-step surfaces (page/sidebar/elevated) plus `sunken`, hairline `border-subtle`, a single blue interaction accent (`interactive`, `interactive-hover`, `interactive-foreground`; `ring` now follows it) separate from `brand`, segmented-control tokens, a two-layer `shadow-sm/md/lg` elevation scale driven by `--shadow-ambient`, `ease-standard`, a semantic type scale (`text-ui`, `text-body`, `text-input`, `text-title`, `text-display`, `text-hero`), a system serif `font-display`, a `--z-*` layer scale and a 0.5rem base radius.
  
  Migration: visuals shift app-wide (darker dark palette, smaller radius, blue focus rings). Prefer `bg-interactive` for selection/"today"/focus and keep `primary` for the main CTA.

## 0.20.0

### Minor Changes

- [#130](https://github.com/kaycabral/toolkit/pull/130) [`bfc3561`](https://github.com/kaycabral/toolkit/commit/bfc356119b5452aafc412cc2f391ddcb20059fa8) Thanks [@kaycabral](https://github.com/kaycabral)! - List rows with `href` and `actions` get a link layer under the ⋯ (long press previews the link; `linkLabel` names it when the title is not text). Phone sheets (settings, create) reach the bottom of the screen again (`max-h-none`).

### Patch Changes

- [#130](https://github.com/kaycabral/toolkit/pull/130) [`bfc3561`](https://github.com/kaycabral/toolkit/commit/bfc356119b5452aafc412cc2f391ddcb20059fa8) Thanks [@kaycabral](https://github.com/kaycabral)! - Phones: PageHeader draws no box of its own (only visible pieces join Main's layout), and plain lists pull back their edge rows' padding so Main alone owns the top space.

## 0.19.4

### Patch Changes

- [#128](https://github.com/kaycabral/toolkit/pull/128) [`0c43668`](https://github.com/kaycabral/toolkit/commit/0c4366859af2592ca43a5a4edb372a9f2942bf6b) Thanks [@kaycabral](https://github.com/kaycabral)! - List rows keep the system link preview on long press; only text selection is blocked on phones.

## 0.19.3

### Patch Changes

- [#126](https://github.com/kaycabral/toolkit/pull/126) [`9ee394a`](https://github.com/kaycabral/toolkit/commit/9ee394ac1d673b759d48bf6717dddd637c529567) Thanks [@kaycabral](https://github.com/kaycabral)! - PageHeader leaves the layout on phones when its actions live in the app bar (Main alone owns the top space); list rows take a long press as one block on phones (no text selection or callout).

## 0.19.2

### Patch Changes

- [#123](https://github.com/kaycabral/toolkit/pull/123) [`5d34301`](https://github.com/kaycabral/toolkit/commit/5d343011b9c76515ba6cde9b5a1d57e4ecdc43a8) Thanks [@kaycabral](https://github.com/kaycabral)! - Phones: `Main` gives the content 16px under the app bar again (as on the sides), so cards, inputs and headers no longer touch the bar — the Claude app keeps that breath too.

## 0.19.1

### Patch Changes

- [#121](https://github.com/kaycabral/toolkit/pull/121) [`b425354`](https://github.com/kaycabral/toolkit/commit/b425354fc0c4e3140ef1026127d56b346d261416) Thanks [@kaycabral](https://github.com/kaycabral)! - Fix (0.19 regression): settings row controls keep their size again — only a lone text value (an e-mail) shrinks and truncates; a button such as "Trocar conta" no longer overflows the row on phones.

## 0.19.0

### Minor Changes

- [#119](https://github.com/kaycabral/toolkit/pull/119) [`0c9e31a`](https://github.com/kaycabral/toolkit/commit/0c9e31a5a96610d8a7a42031f102d63e79973f79) Thanks [@kaycabral](https://github.com/kaycabral)! - Claude app measurements and the last shared pieces: the phone app bar is the Claude app's (44px row flush with the top safe area + 10px, 54px in all); `Main` stacks a screen's blocks with the DS rhythm (`flex flex-col gap-6`), so every route and its skeleton share the same vertical spacing; `SheetDialogContent` (a dialog that is a sheet with the ✕/title/✓ bar on phones) and `RoutedEditorSheet` (a routed editor that opens as a sheet on phones, inline elsewhere); `CreateDialog` hands the form's `FormData` to `onSubmit`; `DialogContent` caps its height and scrolls on larger screens; a long settings value truncates instead of widening the row.

## 0.18.0

### Minor Changes

- [#117](https://github.com/kaycabral/toolkit/pull/117) [`b8afb43`](https://github.com/kaycabral/toolkit/commit/b8afb439bb03af6bbda11392c65d18208471797c) Thanks [@kaycabral](https://github.com/kaycabral)! - Perfil like the Claude app on phones: `AccountSettings` shows the big photo on top (with "Editar foto" through `onEditPhoto`) and leaves the photo and e-mail rows to larger screens; settings rows with a text field put it in the row itself, borderless, after a fixed label column ("Nome completo  Guardian"); "Excluir conta" carries the trash icon. Fix: translucent bars (app bar, settings bar, sheet bar) repaint right away when the theme changes instead of keeping the old color until a scroll.

## 0.17.0

### Minor Changes

- [#115](https://github.com/kaycabral/toolkit/pull/115) [`81ade72`](https://github.com/kaycabral/toolkit/commit/81ade72b2c8ba04da8ff6ec985c7d8016e405480) Thanks [@kaycabral](https://github.com/kaycabral)! - Pieces the apps were rebuilding by hand: `FilterMenu` (the Claude-style filter menu — phone app-bar button with an active dot, desktop "Filtros" button, drill-in choices with group headings, a period filter with presets and a custom range dialog, "Limpar filtros"); `StatCard` (dashboard metric with a toned trend); `ListSkeleton` (the list loading rows for a server `loading.tsx`); `AppBarButton` `indicator`; `PageHeader` `primaryAction.disabled`/`disabledReason`, and an actions-only header that portals everything to the app bar no longer leaves an empty row on phones; `ListItemMedia` fills with an image child; the list row badge hides on phones (say the status in the description there).

## 0.16.0

### Minor Changes

- [#112](https://github.com/kaycabral/toolkit/pull/112) [`d20fa09`](https://github.com/kaycabral/toolkit/commit/d20fa097b5c1078f97034414cf0cd455ac6a9bf7) Thanks [@kaycabral](https://github.com/kaycabral)! - Claude app spacing and settings behavior on phones: the app bar is 56px (was 64) and `Main` starts the content right under it with 64px at the bottom for the floating action (was 8px / 96px); settings forms built on `useAutosaveForm` save only from a ✓ on the settings bar (`saveAction`), disabled until something changes, leaving the section discards the draft (larger screens keep saving on blur); `AccountSettings` takes `onDeleteAccount` and shows "Excluir conta" as the last row, behind a confirmation.

## 0.15.0

### Minor Changes

- [#110](https://github.com/kaycabral/toolkit/pull/110) [`68fa826`](https://github.com/kaycabral/toolkit/commit/68fa826ec6c43894fa62ebef1b818a0812b8ff63) Thanks [@kaycabral](https://github.com/kaycabral)! - `openHashSection(prefix, section)` opens a hash-addressed modal from code, and `useHashSection` re-reads the hash on a link to the section the URL already holds — fixes settings not reopening after a server action refresh put the hash back (e.g. switching spaces). `Container`'s `md` gutter now matches `Main` (16px on phones, 24px from md), so every app shows the same edge as the Claude app. A screen marked `data-fills-viewport` (a calendar grid) now runs to the bottom edge on phones instead of stopping above the home indicator.

## 0.14.0

### Minor Changes

- [#108](https://github.com/kaycabral/toolkit/pull/108) [`e380cc0`](https://github.com/kaycabral/toolkit/commit/e380cc0041b54b83d297e5b1d671680eb7381f90) Thanks [@kaycabral](https://github.com/kaycabral)! - `PageHeader` takes a `primaryAction` (label, icon, `onSelect` or a link `render`): a button at the end of the title row on larger screens and the `FloatingAction` pill on phones, so apps no longer render and hide two create buttons.

## 0.13.1

### Patch Changes

- [#106](https://github.com/kaycabral/toolkit/pull/106) [`bbdbc1c`](https://github.com/kaycabral/toolkit/commit/bbdbc1c61b62a92d5c57aab9b4dbc7d43c5ecd04) Thanks [@kaycabral](https://github.com/kaycabral)! - Installed app (home-screen PWA on iOS and Android): the app shell is pinned to the screen edges (`position: fixed; inset: 0`) instead of `100dvh`, which iOS standalone with `viewport-fit=cover` reports short by the safe area (WebKit bug 254868) and Android WebView PWAs report tall. New `h-app` utility does the same for an app's own full-screen surfaces.

## 0.13.0

### Minor Changes

- [#104](https://github.com/kaycabral/toolkit/pull/104) [`76e602d`](https://github.com/kaycabral/toolkit/commit/76e602dba965073b71856aa3e9ec0934afffd72b) Thanks [@kaycabral](https://github.com/kaycabral)! - Phones, Claude app style: `List` drops its card and dividers for plain rows; `--sheet` / `--sheet-raised` tokens give modal sheets (settings, create dialogs) a tone apart from the page; `CreateDialog` (✕, title, round ✓; pill fields) plus `SheetBar` and `SHEET_DIALOG_CLASS` for screens with their own form; a settings section's `AppBarActions` land on the settings bar; and a `DropdownMenuDrill` left open no longer reopens the menu empty.

## 0.12.0

### Minor Changes

- [#100](https://github.com/kaycabral/toolkit/pull/100) [`387eef8`](https://github.com/kaycabral/toolkit/commit/387eef83f36e43faf1da1346d6837d992c583c7a) Thanks [@kaycabral](https://github.com/kaycabral)! - Phone chrome like the Claude app: `AppBarActions` + `AppBarButton` put page actions (e.g. filters) on the right of the app bar, `FloatingAction` floats the screen's create pill at the bottom right (phones only), `DropdownMenuDrill` expands a choice ("Categoria / Todas ›") in place of the whole menu, and `Main`/`Container` use a 16px gutter on phones.

- [#102](https://github.com/kaycabral/toolkit/pull/102) [`3cc5a50`](https://github.com/kaycabral/toolkit/commit/3cc5a5009d1cace35e887e02fd0a5301ee4f842e) Thanks [@kaycabral](https://github.com/kaycabral)! - `SettingsDialog` on phones: a section can take a `mobileLabel` (e.g. "Perfil" for "Conta") for the home row and the app bar, and a `SettingsGroup` titled like the open section drops its heading, since the app bar already names it (Claude app).

## 0.11.1

### Patch Changes

- [#98](https://github.com/kaycabral/toolkit/pull/98) [`a119f0d`](https://github.com/kaycabral/toolkit/commit/a119f0de981e149dc4246050a88bc102de82acdf) Thanks [@kaycabral](https://github.com/kaycabral)! - `AppShell`: the desktop toolbar (toggle, back, forward) is no longer rendered in phone mode. At the `md` edge (CSS desktop, JS phone) it covered the phone menu button and swallowed its taps.

## 0.11.0

### Minor Changes

- [#96](https://github.com/kaycabral/toolkit/pull/96) [`9ca040c`](https://github.com/kaycabral/toolkit/commit/9ca040cf5d75e9a134f7cf02774e63829b57d962) Thanks [@kaycabral](https://github.com/kaycabral)! - Phone layout like the Claude iOS app; tablets and desktops are unchanged.
  
  - `AppShell`: round menu button, centered screen title (active route or `title`), drawer with native-size routes and the account avatar + create pill at the bottom, create pill floating over the content.
  - `SettingsDialog`: full-screen sheet with the sections listed in grouped cards, push navigation with a back button, an identity card (`account`) and an (i) menu with version and links (`about`). `SettingsGroup`/`SettingsItem` render as cards and larger rows.
  - Safe areas: header, content, drawer and settings clear the status bar and the home indicator / gesture bar when the app sets `viewportFit: 'cover'`; new `pt-safe`, `pb-safe`, `px-safe` utilities.
  - 17px root font on phones (iOS Body), so text, icons and touch targets reach native size.
  
  Behavior change: on phones the compact `account` menu moves from the header to the drawer's footer.
  
  Also on phones: `AppShell` `mobileAccount` (round initials that open the settings, no menu; without it the drawer folds the `footer` trigger into a round button); `SettingsDialog` `workspaces` (switcher on top), `appearance` (theme tiles at the end) and `signOut`; new `WorkspacePicker` for the first-run workspace choice.
  
  Phones also get: a translucent app bar fixed over the content (the content scrolls under it) and the same bar on the settings sheet (shared `lib/mobile-chrome`); no flash of the desktop header before hydration (`useMobileState`); `primaryAction` may be a callback (`onSelect`); `PageHeader` keeps the title for screen readers only (the app bar shows it); no floating create pill (the action lives in the drawer).

## 0.10.0

### Minor Changes

- [#91](https://github.com/kaycabral/toolkit/pull/91) [`2520492`](https://github.com/kaycabral/toolkit/commit/2520492f9a68f899fcf2d697b51c2dc8d22d5f8a) Thanks [@kaycabral](https://github.com/kaycabral)! - App chrome and settings like the Claude app.
  
  - `AppShell` defaults to `collapsible="offcanvas"` with a fixed toolbar (sidebar toggle, history back/forward — disabled when the browser's Navigation API says there is nowhere to go); collapsed, the sidebar peeks over the content on hover of the toggle or the left edge, a click pins it and the rail collapses a pinned one; a peek with a menu open from it (e.g. the account menu) stays until a click lands outside. With nothing in `headerStart`/`headerEnd` the top bar shows only on phones; the new `primaryAction` (a nav item) is the first, highlighted row of the sidebar list, in the nav rhythm; `brand` is optional. The rows have no tooltip (their label is visible); `collapsible="icon"` keeps the previous behavior, tooltips included. New parts for custom shells: `SidebarPeekProvider`, `PeekSidebar`, `AppToolbar`, `useSidebarPeek`, `APP_TOOLBAR_HEIGHT`.
  - `SettingsDialog` gets a title bar, a search with a clear button (label and `keywords`, ignoring case, accents and plurals), grouped sections (`group`) and new building blocks `SettingsGroup` and `SettingsItem`. **Breaking:** `navLabel` and `title` move to `labels` (`labels.nav`, `labels.title`); the active section's label is no longer a heading.
  - Standard sections: `AccountSettings` (profile; `profileRows` puts the app's editable rows in the same group) and `ThemeSetting` (system / light / dark).
  - The sidebar is wider by default: 20rem (was 14rem), close to the Claude app's.
  - The account menu popup (`UserMenu`) is 17rem wide (was 14rem), like the Claude app's; `USER_MENU_WIDTH` gives the same width to account menus composed by apps.
  - The `AppShell` content keeps a stable scrollbar gutter; screens that fill the viewport opt out with `data-fills-viewport`.
  - `Avatar` gets `shape="square"` (for businesses, spaces) and `AvatarFallback` a `colorSeed` that paints a stable color per id; `DropdownMenuItem` gets `variant="highlight"` (blue label) for creation actions.
  - Settings rows: `SettingsItem` gets `htmlFor`, `leading` (icon/avatar), `layout="stacked"`, `as="li"` and the standard compact width for inputs/selects; `SettingsGroup` gets `listLabel`; new `SettingsEmpty`. `AlertDialogAction` takes a `variant`. New `DropdownMenuAccountHeader` (the `UserMenu` header) for app-composed account menus.
  - `Table variant="settings"`: the Claude-app list inside a settings group (small muted header, 44px rows, edges aligned, no hover fill).
  - `useAutosaveForm`: settings fields that save themselves (blur/Enter, Escape undoes — the settings dialog no longer closes on that Escape, select/switch on change), with a confirmation toast and `onSaved`.
  - Tooltips open after 500ms by default (was 0), so clicking a button does not flash its tooltip; `AppShell` no longer forces 0.
  - Sidebar texts are pt-BR ("Alternar barra lateral", "Barra lateral").
  - `ThemeProvider` defaults to `attribute="class"`, `defaultTheme="system"`, `enableSystem`.

## 0.9.0

### Minor Changes

- [#89](https://github.com/kaycabral/toolkit/pull/89) [`18713c0`](https://github.com/kaycabral/toolkit/commit/18713c052199774b4fd7e9158f86145ba13fbe2e) Thanks [@kaycabral](https://github.com/kaycabral)! - Add layout primitives: `Container` (cva `size` prose/sm/md/lg/xl + `gutter`, `asChild`), `PageHeader` (title, description, actions) with `PageHeaderSkeleton`, and `ThemeToggle` (icon/text variants, pt-BR labels overridable). `SheetContent`, `DialogContent` and `DialogFooter` accept `closeLabel` to localize the built-in close button.

## 0.8.0

### Minor Changes

- [#83](https://github.com/kaycabral/toolkit/pull/83) [`379bc70`](https://github.com/kaycabral/toolkit/commit/379bc7083fcea537a1b0bf50e899a5a6e163d506) Thanks [@kaycabral](https://github.com/kaycabral)! - Add semantic color tokens (`success`, `warning`, `info` with `-foreground`, `-muted` and `-muted-foreground`; `positive`/`negative` for finance amounts) in light and dark, a `tone` prop on `Badge` and `neutral` tone on `StatusDot` (both now token-based), and a `@cbrl/design/tokens` JS export with light-theme hex/oklch values for OG images and emails.

## 0.7.0

### Minor Changes

- [#81](https://github.com/kaycabral/toolkit/pull/81) [`46f8aa9`](https://github.com/kaycabral/toolkit/commit/46f8aa967268a27c16911220c4365cb1b90d7f0d) Thanks [@kaycabral](https://github.com/kaycabral)! - Add `@cbrl/design/form`: react-hook-form bindings (`Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormDescription`, `FormMessage`, `useFormField`). `react-hook-form` is an optional peer dependency, so it lives in its own entry and the root entry keeps working without it.

## 0.6.3

### Patch Changes

- [#70](https://github.com/kaycabral/toolkit/pull/70) [`cfe4d09`](https://github.com/kaycabral/toolkit/commit/cfe4d09511303d2260c5483a505653a6318a2a6a) Thanks [@kaycabral](https://github.com/kaycabral)! - Drop the always-on `html` scrollbar when the app shell is mounted: the shell scrolls inside `app-scroll`, so the forced document scrollbar showed up as a dead second bar.

## 0.6.2

### Patch Changes

- [#67](https://github.com/kaycabral/toolkit/pull/67) [`d12da92`](https://github.com/kaycabral/toolkit/commit/d12da92f4a66080f692aa071e8b9ef65107e64ec) Thanks [@kaycabral](https://github.com/kaycabral)! - `useHashSection` keeps `history.state` and re-states fragment-only navigations so the Next.js App Router no longer strips the hash and closes the section. `StatusDot` gets lighter dark-mode tones (success/warning/info). `AvatarGroup`'s default "+K" accessible name is now language-neutral (`"+K"` instead of `"K more"`).

## 0.6.1

### Patch Changes

- [#65](https://github.com/kaycabral/toolkit/pull/65) [`3adc0ab`](https://github.com/kaycabral/toolkit/commit/3adc0abc29d74c63490f4fe6efc4469c3b7e3ffb) Thanks [@kaycabral](https://github.com/kaycabral)! - Restore visible sidebar hover: light `--background` and `--sidebar` go to `oklch(0.985 0 0)`, a step lighter than `--accent`/`--sidebar-accent` (`0.97`), which they had matched since 0.6.0. Cards and popovers stay white.

## 0.6.0

### Minor Changes

- [#64](https://github.com/kaycabral/toolkit/pull/64) [`baebc85`](https://github.com/kaycabral/toolkit/commit/baebc852328820171a5aaede3c87595ad2f7a925) Thanks [@kaycabral](https://github.com/kaycabral)! - AvatarGroup: optional `max` renders the first N avatars and collapses the rest into a "+K" `AvatarGroupCount` (`overflowLabel` sets its accessible name). Without `max` nothing changes.

- [#64](https://github.com/kaycabral/toolkit/pull/64) [`baebc85`](https://github.com/kaycabral/toolkit/commit/baebc852328820171a5aaede3c87595ad2f7a925) Thanks [@kaycabral](https://github.com/kaycabral)! - `ButtonGroup`, `ButtonGroupSeparator`, `ButtonGroupText` and `buttonGroupVariants` (shadcn's button-group): joined borders, focus on top, horizontal or vertical. README shows a split button.

- [#64](https://github.com/kaycabral/toolkit/pull/64) [`baebc85`](https://github.com/kaycabral/toolkit/commit/baebc852328820171a5aaede3c87595ad2f7a925) Thanks [@kaycabral](https://github.com/kaycabral)! - Tabs: `TabsList` never hides the active tab (horizontal scroll without scrollbar, edge fade masks only where tabs are hidden, active tab revealed on mount/resize/change; reduced motion is instant). On by default for both variants, opt out with `scrollable={false}`. New hooks `useScrollStrip` and `useElementSize`.

- [#64](https://github.com/kaycabral/toolkit/pull/64) [`baebc85`](https://github.com/kaycabral/toolkit/commit/baebc852328820171a5aaede3c87595ad2f7a925) Thanks [@kaycabral](https://github.com/kaycabral)! - `SettingsDialog`: settings-modal shell (section nav as a column from `sm` or a scrolling strip on phones, header, scrolling content; controlled or uncontrolled section) and `useHashSection(prefix, keys?)` to route it through `#prefix/section`.

- [#64](https://github.com/kaycabral/toolkit/pull/64) [`baebc85`](https://github.com/kaycabral/toolkit/commit/baebc852328820171a5aaede3c87595ad2f7a925) Thanks [@kaycabral](https://github.com/kaycabral)! - `StatusDot` (tones `success`/`warning`/`destructive`/`info`/`muted`, sizes, optional `pulse`, `label` for an accessible name) and `success`/`warning`/`info` status variants on `Badge`.

- [#64](https://github.com/kaycabral/toolkit/pull/64) [`baebc85`](https://github.com/kaycabral/toolkit/commit/baebc852328820171a5aaede3c87595ad2f7a925) Thanks [@kaycabral](https://github.com/kaycabral)! - Surface tokens: light mode paints the page (`--background`) and `--sidebar` a soft gray (`oklch(0.97 0 0)`) so white cards and popovers stand out; dark `--popover` is lighter than `--card` (`oklch(0.24 0 0)`); new `shadow-popup` elevation token. Visual change for every app: to keep the all-white light page, redefine `--background`/`--sidebar` in the app's `:root`.

## 0.5.0

### Minor Changes

- [#53](https://github.com/kaycabral/toolkit/pull/53) [`13d50a2`](https://github.com/kaycabral/toolkit/commit/13d50a21b007a0f8359c1eef534761f20de7fbed) Thanks [@kaycabral](https://github.com/kaycabral)! - Tabs: `variant="line"` on `TabsList` (underlined, full-width, scrolls sideways) and `TabsCount` for item counts beside a tab label.

## 0.4.0

### Minor Changes

- [#51](https://github.com/kaycabral/toolkit/pull/51) [`3959e57`](https://github.com/kaycabral/toolkit/commit/3959e57bc94e3313c3e6a04e877d8abcdf1672d6) Thanks [@kaycabral](https://github.com/kaycabral)! - `AppShell` takes `defaultOpen`, `open` and `onOpenChange` (passed to its `SidebarProvider`), so an app can control the sidebar's expanded state — e.g. remember it across reloads in its own storage.

### Patch Changes

- [#51](https://github.com/kaycabral/toolkit/pull/51) [`3959e57`](https://github.com/kaycabral/toolkit/commit/3959e57bc94e3313c3e6a04e877d8abcdf1672d6) Thanks [@kaycabral](https://github.com/kaycabral)! - `Calendar`/`DateField` with `captionLayout="dropdown"`: the month and year selects open again. The arrows' nav bar covered the caption row and swallowed the clicks; now only the arrows take pointer events.

- [#51](https://github.com/kaycabral/toolkit/pull/51) [`3959e57`](https://github.com/kaycabral/toolkit/commit/3959e57bc94e3313c3e6a04e877d8abcdf1672d6) Thanks [@kaycabral](https://github.com/kaycabral)! - `List`: rows with `onClick` (rendered as a `<button>`) now span the whole row and align left, like link and static rows; before they were content-sized and centered.

## 0.3.0

### Minor Changes

- [#36](https://github.com/kaycabral/toolkit/pull/36) [`8a45455`](https://github.com/kaycabral/toolkit/commit/8a45455bb4c0e66bdc3575217bd5089bd6de45e3) Thanks [@kaycabral](https://github.com/kaycabral)! - Move `Calendar` (and `DateField`, which composes it) to react-day-picker 10. `Calendar` forwards react-day-picker's props, so the APIs v10 removed are gone from it too: `fromMonth`/`fromYear`/`fromDate` and `toMonth`/`toYear`/`toDate` (use `startMonth`/`endMonth`, or `hidden={{ before, after }}`), `initialFocus` (use `autoFocus`), the `onDayKey*`/`onDayPointer*`/`onDayTouch*`/`onWeekNumberClick` handlers (use a custom `DayButton`/`WeekNumber`), the deprecated `classNames`/`styles` keys (`table`, `cell`, `caption`, ...), `components.Button` and the `formatMonthCaption`/`formatYearCaption`/`labelDay`/`labelCaption` aliases. The month grid now actually receives the `w-full border-collapse` classes (v9 silently dropped the deprecated `table` key); the rendered look is unchanged. Also bumps `lucide-react` to `^1.75.0`.

## 0.2.0

### Minor Changes

- [#19](https://github.com/kaycabral/toolkit/pull/19) [`9b7fcb3`](https://github.com/kaycabral/toolkit/commit/9b7fcb3aaa17ad47a17d75151feaf9c331d355a3) Thanks [@kaycabral](https://github.com/kaycabral)! - Add `ThemeProvider` (client wrapper over `next-themes`), the `WhatsappIcon` and `GoogleIcon` brand icons (decorative by default, accessible with `title`), and the `initials(primary, fallback?)` avatar helper. `UserMenu` now derives its fallback with `initials`, so a single word yields its first two characters (`'Ada'` → `'AD'`) and an email no longer splits on `@`/`.`; `userMenuInitials` is deprecated in favor of `initials`. The package's own tests now use `installJsdomPolyfills()` from `@cbrl/testing`.
