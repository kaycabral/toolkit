---
'@cbrl/design': minor
---

EmptyState and FilterMenu after Claude.

- EmptyState: no box (the `variant` prop is gone), line art, `muted` typography and a `secondary` button.
- FilterMenu: icon-only trigger on larger screens that turns blue while filtered; `layout="submenu"` (default, side menus with the current value) or `layout="flat"` (labelled sections); new `kind: 'multi'` (checkboxes with counts) and `kind: 'toggle'` filters; "Limpar filtros" only while filtered; picking keeps the menu open. Phones unchanged.
- DropdownMenu: `DropdownMenuSubTrigger` takes `value`; `DropdownMenuCheckboxItem` takes `indicator="checkbox"` and `meta`; the check stays blue on hover.
- Checkbox exports `CHECKBOX` (its look, reused by menu items).
- Dark `--accent` is one step over the popover, so menu hover shows.
