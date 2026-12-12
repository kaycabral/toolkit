'use client'

import { ListFilter } from 'lucide-react'
import * as React from 'react'

import { AppBarActions, AppBarButton } from './app-bar'
import { Button } from './button'
import { DateField } from './date-field'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from './dialog'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuDrill,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from './dropdown-menu'
import { Field, FieldLabel } from './field'
import { typographyVariants } from './typography'

// A list screen's filters as the Claude app's filter menu. Phones open it from
// a round button on the right of the app bar (with a dot while any filter is
// on), each filter a drill-in ("Categoria / Todas ›"). Larger screens open it
// from an icon button that turns blue while any filter is on, in one of
// Claude's two layouts: `submenu` (Artefatos: "Tipo  Qualquer ›" rows opening
// a side menu, for many filters) or `flat` (Agendados: labelled sections with
// the blue check, for few options). The app keeps the state (usually the
// URL); the DS owns the look.

// Radix radio items speak strings; the "all" option uses this instead of ''.
const ALL = '__all__'
const CUSTOM = '__custom__'
const toRadio = (value: string) => (value === '' ? ALL : value)
const fromRadio = (value: string) => (value === ALL ? '' : value)

/**
 * One choice of a filter; `''` is the "all" option. A `group` heads a run of
 * options; `count` is shown muted at the end of a multi-select option.
 */
export type FilterOption = { value: string; label: string; group?: string; count?: number }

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

/**
 * Several values at once (checkboxes), as Claude's "Tipo". `[]` = any.
 *
 * With `allLabel`, `[]` reads as "everything picked": every box shows checked
 * under an "all" row, so unchecking one leaves "all but that one"; unchecking
 * the "all" row clears every box (still `[]` until one is picked), so picking
 * one next leaves only that one. Checking every option goes back to `[]`.
 */
export type FilterMenuMulti = {
  key: string
  kind: 'multi'
  label: string
  values: readonly string[]
  options: readonly FilterOption[]
  onChange: (values: string[]) => void
  /** Label of the "all" row (e.g. "Todos os bancos"); see above. */
  allLabel?: string
}

/** An on/off row, as Claude's "Fixados" or "Mostrar tarefas que o Claude configurou". */
export type FilterMenuToggle = {
  key: string
  kind: 'toggle'
  label: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
}

export type FilterMenuFilter =
  FilterMenuChoice | FilterMenuPeriod | FilterMenuMulti | FilterMenuToggle

export type FilterMenuLabels = {
  trigger: string
  clear: string
  anyPeriod: string
  custom: string
  from: string
  to: string
  apply: string
  /** Value of a multi-select with nothing picked. */
  any: string
  /** Value of a multi-select with several picked. */
  selected: (count: number) => string
  /** Value of a multi-select with an `allLabel` that leaves one option out. */
  except: (label: string) => string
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
  any: 'Qualquer',
  selected: (count) => `${count} selecionados`,
  except: (label) => `Todos menos ${label}`,
  range: (from, to) => [from, to].filter(Boolean).join(' – '),
}

const isPeriod = (filter: FilterMenuFilter): filter is FilterMenuPeriod =>
  'kind' in filter && filter.kind === 'period'
const isMulti = (filter: FilterMenuFilter): filter is FilterMenuMulti =>
  'kind' in filter && filter.kind === 'multi'
const isToggle = (filter: FilterMenuFilter): filter is FilterMenuToggle =>
  'kind' in filter && filter.kind === 'toggle'

// Picking keeps the menu open, as Claude's filter menus.
const keepOpen = (event: Event) => event.preventDefault()

function multiLabel(filter: FilterMenuMulti, labels: FilterMenuLabels): string {
  if (filter.values.length === 0) return filter.allLabel ?? labels.any
  if (filter.allLabel !== undefined && filter.values.length === filter.options.length - 1) {
    const left = filter.options.find((o) => !filter.values.includes(o.value))
    if (left) return labels.except(left.label)
  }
  if (filter.values.length > 1) return labels.selected(filter.values.length)
  // Exactly one value here.
  const only = filter.values.join('')
  return filter.options.find((o) => o.value === only)?.label ?? only
}

function toggleValue(values: readonly string[], value: string, on: boolean): string[] {
  return on ? [...values, value] : values.filter((v) => v !== value)
}

function periodState(filter: FilterMenuPeriod, labels: FilterMenuLabels) {
  const preset = filter.presets.find((p) => p.from === filter.from && p.to === filter.to)
  let current = ''
  if (preset) current = preset.key
  else if (filter.from !== '' || filter.to !== '') current = CUSTOM
  let shown = labels.anyPeriod
  if (preset) shown = preset.label
  else if (current === CUSTOM) shown = labels.range(filter.from, filter.to)
  return { current, shown }
}

function choiceLabel(filter: FilterMenuChoice): string {
  return filter.options.find((o) => o.value === filter.value)?.label ?? filter.value
}

function ChoiceOptions({ filter, stay }: { filter: FilterMenuChoice; stay?: boolean }) {
  let group: string | undefined
  return (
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
            <DropdownMenuRadioItem
              value={toRadio(option.value)}
              onSelect={stay ? keepOpen : undefined}
            >
              {option.label}
            </DropdownMenuRadioItem>
          </React.Fragment>
        )
      })}
    </DropdownMenuRadioGroup>
  )
}

function MultiOptions({ filter }: { filter: FilterMenuMulti }) {
  // "All" mode only: the "all" row was unchecked, so every box shows empty
  // while the filter itself stays on everything until one is picked.
  // It is dropped only once the app reports a pick (values non-empty), never
  // on the click itself: the app may apply the change a render later (URL
  // state), and resetting first would flash every box checked in between.
  const [cleared, setCleared] = React.useState(false)
  if (cleared && filter.values.length > 0) setCleared(false)
  const allMode = filter.allLabel !== undefined
  const everything = allMode && filter.values.length === 0
  const isChecked = (value: string) => (everything ? !cleared : filter.values.includes(value))
  const pick = (value: string, on: boolean) => {
    let base: readonly string[] = filter.values
    if (everything) base = cleared ? [] : filter.options.map((o) => o.value)
    const next = toggleValue(base, value, on)
    // Every option picked is the same as no filter.
    filter.onChange(allMode && next.length === filter.options.length ? [] : next)
  }
  let group: string | undefined
  return (
    <>
      {allMode ? (
        <>
          <DropdownMenuCheckboxItem
            indicator="checkbox"
            checked={everything && !cleared}
            onSelect={keepOpen}
            onCheckedChange={(on) => {
              setCleared(!on)
              if (on) filter.onChange([])
            }}
          >
            {filter.allLabel}
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
        </>
      ) : null}
      {filter.options.map((option) => {
        const heading = option.group !== undefined && option.group !== group
        group = option.group
        return (
          <React.Fragment key={option.value}>
            {heading ? <DropdownMenuLabel>{option.group}</DropdownMenuLabel> : null}
            <DropdownMenuCheckboxItem
              indicator="checkbox"
              meta={option.count}
              checked={isChecked(option.value)}
              onSelect={keepOpen}
              onCheckedChange={(on) => pick(option.value, on)}
            >
              {option.label}
            </DropdownMenuCheckboxItem>
          </React.Fragment>
        )
      })}
    </>
  )
}

function PeriodOptions({
  filter,
  labels,
  onCustom,
  stay,
}: {
  filter: FilterMenuPeriod
  labels: FilterMenuLabels
  onCustom: () => void
  stay?: boolean
}) {
  const { current } = periodState(filter, labels)
  return (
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
      <DropdownMenuRadioItem value={ALL} onSelect={stay ? keepOpen : undefined}>
        {labels.anyPeriod}
      </DropdownMenuRadioItem>
      {filter.presets.map((p) => (
        <DropdownMenuRadioItem key={p.key} value={p.key} onSelect={stay ? keepOpen : undefined}>
          {p.label}
        </DropdownMenuRadioItem>
      ))}
      <DropdownMenuRadioItem value={CUSTOM}>{labels.custom}</DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
  )
}

function ToggleItem({ filter }: { filter: FilterMenuToggle }) {
  return (
    <DropdownMenuCheckboxItem
      checked={filter.checked}
      onSelect={keepOpen}
      onCheckedChange={(on) => filter.onChange(on)}
    >
      <span className="grid min-w-0">
        <span>{filter.label}</span>
        {filter.description ? (
          <span className={typographyVariants({ variant: 'muted' })}>{filter.description}</span>
        ) : null}
      </span>
    </DropdownMenuCheckboxItem>
  )
}

/** The value a filter row shows (Claude's "Tipo  Qualquer ›"). */
function shownValue(
  filter: FilterMenuChoice | FilterMenuPeriod | FilterMenuMulti,
  labels: FilterMenuLabels,
): string {
  if (isPeriod(filter)) return periodState(filter, labels).shown
  if (isMulti(filter)) return multiLabel(filter, labels)
  return choiceLabel(filter)
}

/** Phone: each filter is a drill-in (unchanged). */
function PhoneFilter({
  filter,
  labels,
  onCustom,
}: {
  filter: FilterMenuFilter
  labels: FilterMenuLabels
  onCustom: () => void
}) {
  if (isToggle(filter)) return <ToggleItem filter={filter} />
  return (
    <DropdownMenuDrill label={filter.label} value={shownValue(filter, labels)}>
      <FilterOptions filter={filter} labels={labels} onCustom={onCustom} />
    </DropdownMenuDrill>
  )
}

function FilterOptions({
  filter,
  labels,
  onCustom,
  stay,
}: {
  filter: FilterMenuChoice | FilterMenuPeriod | FilterMenuMulti
  labels: FilterMenuLabels
  onCustom: () => void
  stay?: boolean
}) {
  if (isPeriod(filter))
    return <PeriodOptions filter={filter} labels={labels} onCustom={onCustom} stay={stay} />
  if (isMulti(filter)) return <MultiOptions filter={filter} />
  return <ChoiceOptions filter={filter} stay={stay} />
}

/** Larger screens, `submenu` layout: a row with the value opening a side menu. */
function SubmenuFilter({
  filter,
  labels,
  onCustom,
}: {
  filter: FilterMenuFilter
  labels: FilterMenuLabels
  onCustom: () => void
}) {
  if (isToggle(filter)) return <ToggleItem filter={filter} />
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger value={shownValue(filter, labels)}>
        {filter.label}
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="min-w-48">
        <FilterOptions filter={filter} labels={labels} onCustom={onCustom} />
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  )
}

/** Larger screens, `flat` layout: a labelled section per filter. */
function FlatFilter({
  filter,
  labels,
  onCustom,
}: {
  filter: FilterMenuFilter
  labels: FilterMenuLabels
  onCustom: () => void
}) {
  if (isToggle(filter)) return <ToggleItem filter={filter} />
  return (
    <>
      <DropdownMenuLabel>{filter.label}</DropdownMenuLabel>
      <FilterOptions filter={filter} labels={labels} onCustom={onCustom} stay />
    </>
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
  /**
   * Larger screens: `submenu` (default) for many filters, each opening a side
   * menu, or `flat` for few options, listed in labelled sections. Phones
   * always drill in.
   */
  layout?: 'submenu' | 'flat'
}

export function FilterMenu({
  filters,
  activeCount,
  onClear,
  leading,
  labels: labelsProp,
  layout = 'submenu',
}: FilterMenuProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const [custom, setCustom] = React.useState<string | null>(null)
  const customFilter = filters.find((f): f is FilterMenuPeriod => isPeriod(f) && f.key === custom)
  const active = activeCount > 0
  const name = active ? `${labels.trigger} (${activeCount})` : labels.trigger
  const head = leading ? (
    <>
      {leading}
      <DropdownMenuSeparator />
    </>
  ) : null

  const phone = (
    <DropdownMenuContent align="end" className="w-72">
      {head}
      {filters.map((filter) => (
        <PhoneFilter
          key={filter.key}
          filter={filter}
          labels={labels}
          onCustom={() => setCustom(filter.key)}
        />
      ))}
      <DropdownMenuSeparator />
      <DropdownMenuItem disabled={!active} onSelect={onClear}>
        {labels.clear}
      </DropdownMenuItem>
    </DropdownMenuContent>
  )

  const Row = layout === 'flat' ? FlatFilter : SubmenuFilter
  const desktop = (
    <DropdownMenuContent align="end" className={layout === 'flat' ? 'min-w-64' : 'min-w-72'}>
      {head}
      {filters.map((filter, index) => (
        <React.Fragment key={filter.key}>
          {layout === 'flat' && index > 0 ? <DropdownMenuSeparator /> : null}
          <Row filter={filter} labels={labels} onCustom={() => setCustom(filter.key)} />
        </React.Fragment>
      ))}
      {/* Claude shows "Limpar filtros" only while something is filtered. */}
      {active ? (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={onClear}>{labels.clear}</DropdownMenuItem>
        </>
      ) : null}
    </DropdownMenuContent>
  )

  return (
    <>
      <AppBarActions>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <AppBarButton aria-label={name} indicator={active}>
              <ListFilter />
            </AppBarButton>
          </DropdownMenuTrigger>
          {phone}
        </DropdownMenu>
      </AppBarActions>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            data-active={active || undefined}
            // While filtered the icon takes the interactive blue, as Claude.
            className="data-active:bg-interactive/10 data-active:text-interactive data-active:hover:text-interactive data-active:aria-expanded:text-interactive max-md:hidden"
            aria-label={name}
          >
            <ListFilter />
          </Button>
        </DropdownMenuTrigger>
        {desktop}
      </DropdownMenu>
      {customFilter ? (
        <CustomPeriodDialog filter={customFilter} labels={labels} onClose={() => setCustom(null)} />
      ) : null}
    </>
  )
}
