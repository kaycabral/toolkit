'use client'

import { ListFilter } from 'lucide-react'
import * as React from 'react'

import { AppBarActions, AppBarButton } from './app-bar'
import { Badge } from './badge'
import { Button } from './button'
import { DateField } from './date-field'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from './dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuDrill,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown-menu'
import { Field, FieldLabel } from './field'

// A list screen's filters as the Claude app's filter menu: phones open it from
// a round button on the right of the app bar (with a dot while any filter is
// on), larger screens from a "Filtros" button; each filter is a drill-in
// showing its current value ("Categoria / Todas ›"), with "Limpar filtros" at
// the end. The app keeps the state (usually the URL); the DS owns the look.

// Radix radio items speak strings; the "all" option uses this instead of ''.
const ALL = '__all__'
const CUSTOM = '__custom__'
const toRadio = (value: string) => (value === '' ? ALL : value)
const fromRadio = (value: string) => (value === ALL ? '' : value)

/** One choice of a filter; `''` is the "all" option. A `group` heads a run of options. */
export type FilterOption = { value: string; label: string; group?: string }

export type FilterMenuChoice = {
  key: string
  label: string
  /** The current value (`''` = all). */
  value: string
  options: readonly FilterOption[]
  onChange: (value: string) => void
}

export type FilterPeriodPreset = { key: string; label: string; from: string; to: string }

export type FilterMenuPeriod = {
  key: string
  kind: 'period'
  label: string
  /** `YYYY-MM-DD` or `''` (open end). */
  from: string
  to: string
  presets: readonly FilterPeriodPreset[]
  onChange: (from: string, to: string) => void
  /** Bounds of the custom range's date pickers. */
  min?: string
  max?: string
}

export type FilterMenuFilter = FilterMenuChoice | FilterMenuPeriod

export type FilterMenuLabels = {
  trigger: string
  clear: string
  anyPeriod: string
  custom: string
  from: string
  to: string
  apply: string
  /** Shown as the value of a custom range: `${from} – ${to}`. */
  range: (from: string, to: string) => string
}

const DEFAULT_LABELS: FilterMenuLabels = {
  trigger: 'Filtros',
  clear: 'Limpar filtros',
  anyPeriod: 'Qualquer data',
  custom: 'Personalizado…',
  from: 'De',
  to: 'Até',
  apply: 'Aplicar',
  range: (from, to) => [from, to].filter(Boolean).join(' – '),
}

const isPeriod = (filter: FilterMenuFilter): filter is FilterMenuPeriod =>
  'kind' in filter && filter.kind === 'period'

function choiceLabel(filter: FilterMenuChoice): string {
  return filter.options.find((o) => o.value === filter.value)?.label ?? filter.value
}

function ChoiceDrill({ filter }: { filter: FilterMenuChoice }) {
  let group: string | undefined
  return (
    <DropdownMenuDrill label={filter.label} value={choiceLabel(filter)}>
      <DropdownMenuRadioGroup
        value={toRadio(filter.value)}
        onValueChange={(next) => filter.onChange(fromRadio(next))}
      >
        {filter.options.map((option) => {
          const heading = option.group !== undefined && option.group !== group
          group = option.group
          return (
            <React.Fragment key={option.value}>
              {heading ? <DropdownMenuLabel>{option.group}</DropdownMenuLabel> : null}
              <DropdownMenuRadioItem value={toRadio(option.value)}>
                {option.label}
              </DropdownMenuRadioItem>
            </React.Fragment>
          )
        })}
      </DropdownMenuRadioGroup>
    </DropdownMenuDrill>
  )
}

function PeriodDrill({
  filter,
  labels,
  onCustom,
}: {
  filter: FilterMenuPeriod
  labels: FilterMenuLabels
  onCustom: () => void
}) {
  const preset = filter.presets.find((p) => p.from === filter.from && p.to === filter.to)
  let current = ''
  if (preset) current = preset.key
  else if (filter.from !== '' || filter.to !== '') current = CUSTOM
  let shown = labels.anyPeriod
  if (preset) shown = preset.label
  else if (current === CUSTOM) shown = labels.range(filter.from, filter.to)
  return (
    <DropdownMenuDrill label={filter.label} value={shown}>
      <DropdownMenuRadioGroup
        value={toRadio(current)}
        onValueChange={(next) => {
          if (next === CUSTOM) {
            onCustom()
            return
          }
          const picked = filter.presets.find((p) => p.key === next)
          filter.onChange(picked?.from ?? '', picked?.to ?? '')
        }}
      >
        <DropdownMenuRadioItem value={ALL}>{labels.anyPeriod}</DropdownMenuRadioItem>
        {filter.presets.map((p) => (
          <DropdownMenuRadioItem key={p.key} value={p.key}>
            {p.label}
          </DropdownMenuRadioItem>
        ))}
        <DropdownMenuRadioItem value={CUSTOM}>{labels.custom}</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuDrill>
  )
}

function CustomPeriodDialog({
  filter,
  labels,
  onClose,
}: {
  filter: FilterMenuPeriod
  labels: FilterMenuLabels
  onClose: () => void
}) {
  const [from, setFrom] = React.useState(filter.from)
  const [to, setTo] = React.useState(filter.to)
  const id = React.useId()
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{filter.label}</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor={`${id}-from`}>{labels.from}</FieldLabel>
            <DateField
              id={`${id}-from`}
              value={from}
              min={filter.min}
              max={filter.max}
              onValueChange={setFrom}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-to`}>{labels.to}</FieldLabel>
            <DateField
              id={`${id}-to`}
              value={to}
              min={filter.min}
              max={filter.max}
              onValueChange={setTo}
            />
          </Field>
        </div>
        <DialogFooter>
          <Button
            onClick={() => {
              filter.onChange(from, to)
              onClose()
            }}
          >
            {labels.apply}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export type FilterMenuProps = {
  filters: readonly FilterMenuFilter[]
  /** How many filters are on: the trigger's count/dot and whether "Limpar filtros" is enabled. */
  activeCount: number
  onClear: () => void
  /** Items before the filters (e.g. "Selecionar"), separated from them. */
  leading?: React.ReactNode
  labels?: Partial<FilterMenuLabels>
}

export function FilterMenu({
  filters,
  activeCount,
  onClear,
  leading,
  labels: labelsProp,
}: FilterMenuProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const [custom, setCustom] = React.useState<string | null>(null)
  const customFilter = filters.find((f): f is FilterMenuPeriod => isPeriod(f) && f.key === custom)
  const name = activeCount > 0 ? `${labels.trigger} (${activeCount})` : labels.trigger

  const content = (
    <DropdownMenuContent align="end" className="w-72">
      {leading ? (
        <>
          {leading}
          <DropdownMenuSeparator />
        </>
      ) : null}
      {filters.map((filter) =>
        isPeriod(filter) ? (
          <PeriodDrill
            key={filter.key}
            filter={filter}
            labels={labels}
            onCustom={() => setCustom(filter.key)}
          />
        ) : (
          <ChoiceDrill key={filter.key} filter={filter} />
        ),
      )}
      <DropdownMenuSeparator />
      <DropdownMenuItem disabled={activeCount === 0} onSelect={onClear}>
        {labels.clear}
      </DropdownMenuItem>
    </DropdownMenuContent>
  )

  return (
    <>
      <AppBarActions>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <AppBarButton aria-label={name} indicator={activeCount > 0}>
              <ListFilter />
            </AppBarButton>
          </DropdownMenuTrigger>
          {content}
        </DropdownMenu>
      </AppBarActions>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="max-md:hidden" aria-label={name}>
            <ListFilter /> {labels.trigger}
            {activeCount > 0 ? <Badge>{activeCount}</Badge> : null}
          </Button>
        </DropdownMenuTrigger>
        {content}
      </DropdownMenu>
      {customFilter ? (
        <CustomPeriodDialog filter={customFilter} labels={labels} onClose={() => setCustom(null)} />
      ) : null}
    </>
  )
}
