'use client'

import { ArrowUpDownIcon, LayoutGridIcon, ListIcon } from 'lucide-react'
import type * as React from 'react'

import { Button } from './button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown-menu'
import { SegmentedControl, SegmentedControlItem } from './segmented-control'

type SortOption = { value: string; label: string }

type SortMenuProps = {
  options: SortOption[]
  value: string
  onValueChange: (value: string) => void
  label?: string
  /** Optional "Agrupar por tipo"-style toggle under the options. */
  group?: { label: string; checked: boolean; onCheckedChange: (checked: boolean) => void }
}

/** "Ordenar" dropdown: radio options with check, optional grouping toggle. */
function SortMenu({ options, value, onValueChange, label = 'Ordenar', group }: SortMenuProps) {
  const current = options.find((o) => o.value === value)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" data-slot="sort-menu-trigger">
          <ArrowUpDownIcon />
          <span>{current?.label ?? label}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={value} onValueChange={onValueChange}>
          {options.map((o) => (
            <DropdownMenuRadioItem key={o.value} value={o.value}>
              {o.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        {group ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              checked={group.checked}
              onCheckedChange={(c) => group.onCheckedChange(c === true)}
            >
              {group.label}
            </DropdownMenuCheckboxItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

type ViewMode = 'grid' | 'list'

type ViewToggleProps = {
  value: ViewMode
  onValueChange: (value: ViewMode) => void
  labels?: { grid: string; list: string }
} & Omit<React.ComponentProps<typeof SegmentedControl>, 'value' | 'onValueChange' | 'defaultValue'>

/** Grid / list switch for collection pages. */
function ViewToggle({
  value,
  onValueChange,
  labels = { grid: 'Grade', list: 'Lista' },
  ...props
}: ViewToggleProps) {
  return (
    <SegmentedControl
      aria-label="Visualização"
      value={value}
      onValueChange={(v) => onValueChange(v === 'list' ? 'list' : 'grid')}
      {...props}
    >
      <SegmentedControlItem value="grid" aria-label={labels.grid} className="px-2">
        <LayoutGridIcon />
      </SegmentedControlItem>
      <SegmentedControlItem value="list" aria-label={labels.list} className="px-2">
        <ListIcon />
      </SegmentedControlItem>
    </SegmentedControl>
  )
}

export {
  SortMenu,
  ViewToggle,
  type SortMenuProps,
  type SortOption,
  type ViewMode,
  type ViewToggleProps,
}
