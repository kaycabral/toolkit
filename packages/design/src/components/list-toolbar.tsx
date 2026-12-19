'use client'

import type * as React from 'react'

import { ToolbarSearch } from './search-input'
import { Select, SelectContent, SelectItem, SelectTrigger } from './select'

// Default sentinel value for a filter's "all / no filter" option.
const DEFAULT_FILTER_ALL_VALUE = 'all'
// Language-neutral default for the "all" option label; consumers localize it.
const DEFAULT_FILTER_ALL_LABEL = 'All'

/**
 * Search config, drawn as the DS `ToolbarSearch` (Claude's search icon that
 * opens the field). `onSearch` fires a moment after typing stops or on Enter.
 * `value` is the APPLIED query (e.g. read from a URL param); the draft
 * re-syncs to it whenever it changes from outside (navigation, clear).
 * Provide this config to opt into search; omit it for no search box.
 */
type ListSearchConfig = {
  /** The currently applied query (source of truth; seeds + re-syncs the draft). */
  value: string
  /** Fired with the trimmed text after a typing pause or on Enter. */
  onSearch: (value: string) => void
  /** Placeholder shown in the empty box. */
  placeholder?: string
  /** Accessible label (defaults to the placeholder, then "Search"). */
  ariaLabel?: string
}

/**
 * One filter dropdown (facet-filter pattern). Declarative + controlled: the List
 * renders a `<Select>` whose FIRST option is auto-generated from `label` and
 * means "all / no filter" (`allValue`) — so at rest the trigger reads as the
 * field name ("Horário") and selecting a value replaces it. The List does NOT
 * filter the data — the consumer applies the choice (server query, URL param…)
 * and passes back the already-filtered `items`.
 */
type ListFilterConfig = {
  /** Stable key (React key). */
  key: string
  /**
   * Field name. Doubles as the trigger's accessible name (`aria-label`) AND the
   * label of the auto-prepended "all" option shown at rest.
   */
  label: string
  /** Current selection — `allValue` when no filter is applied. */
  value: string
  /** Fired with the chosen option value (`allValue` for "all"). */
  onChange: (value: string) => void
  /**
   * The selectable values BEYOND "all" — the List prepends the "all" option
   * itself. Radix Select forbids an empty-string value, so use non-empty values.
   */
  options: readonly { value: string; label: string }[]
  /**
   * The value that means "no filter applied" (the prepended "all" option's
   * value, and the signal for filtered-empty vs truly empty). Defaults to `'all'`.
   */
  allValue?: string
  /**
   * Label of the prepended "all / no filter" option (e.g. "Todos"/"Todas"). It
   * is a real, distinct option — never the field name. Defaults to `'All'`
   * (consumers localize).
   */
  allLabel?: string
}

// Toolbar above the list: an optional search box on the leading edge and an
// optional cluster of filter dropdowns (+ escape-hatch extras) on the trailing
// edge. Purely presentational and controlled — it forwards values up via the
// configs' callbacks and holds no state of its own (the search draft lives in
// ListSearchBox).
function ListToolbar({
  search,
  filters,
  toolbarExtra,
}: {
  search?: ListSearchConfig
  filters?: readonly ListFilterConfig[]
  toolbarExtra?: React.ReactNode
}) {
  return (
    <div data-slot="list-toolbar" className="flex flex-wrap items-center justify-end gap-2">
      {search != null ? (
        <ToolbarSearch
          value={search.value}
          onSearch={search.onSearch}
          placeholder={search.placeholder}
          label={search.ariaLabel}
        />
      ) : null}
      {filters?.map((filter) => {
        const allValue = filter.allValue ?? DEFAULT_FILTER_ALL_VALUE
        const allLabel = filter.allLabel ?? DEFAULT_FILTER_ALL_LABEL
        const selected = filter.options.find((option) => option.value === filter.value)
        return (
          // Facet-filter pattern: the trigger reads as the FIELD NAME at rest
          // and as the chosen value once picked; "all" is its own option.
          <Select key={filter.key} value={filter.value} onValueChange={filter.onChange}>
            <SelectTrigger size="sm" aria-label={filter.label} className="min-w-36">
              <span className="truncate">
                {filter.value === allValue ? filter.label : (selected?.label ?? filter.label)}
              </span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={allValue}>{allLabel}</SelectItem>
              {filter.options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )
      })}
      {toolbarExtra}
    </div>
  )
}

export { DEFAULT_FILTER_ALL_VALUE, ListToolbar, type ListFilterConfig, type ListSearchConfig }
