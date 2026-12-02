'use client'

import { CheckIcon } from 'lucide-react'
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import type * as React from 'react'

import { cn } from '../lib/cn'

type PickerRootProps<V extends string> = Omit<
  React.ComponentProps<typeof RadioGroupPrimitive.Root>,
  'children' | 'orientation' | 'value' | 'defaultValue' | 'onValueChange'
> & {
  /** Accessible name of the group ("Cor do grupo"). */
  'aria-label'?: string
  value?: V
  defaultValue?: V
  /** Called with the option's own (typed) value when it is chosen. */
  onValueChange?: (value: V) => void
  /** Fixed number of columns (grid); omit to wrap freely. */
  columns?: number
}

// Radix still reports the pre-click state in onClick, so a click on the
// already-checked option is a no-op (no duplicate onValueChange).
function choose<V extends string>(
  event: React.MouseEvent<HTMLButtonElement>,
  value: V,
  onValueChange: ((value: V) => void) | undefined,
) {
  if (event.currentTarget.dataset.state === 'checked') return
  onValueChange?.(value)
}

function layout(columns: number | undefined, gap: string) {
  return columns
    ? {
        className: cn('grid w-fit p-1', gap),
        style: { gridTemplateColumns: `repeat(${columns}, auto)` },
      }
    : { className: cn('flex flex-wrap p-1', gap), style: undefined }
}

// Ring in the interactive accent around the selected option; focus ring on keyboard.
const OPTION =
  'ring-offset-background focus-visible:ring-ring/50 data-[state=checked]:ring-interactive relative flex shrink-0 items-center justify-center rounded-full outline-none transition-[box-shadow,transform] duration-150 ease-standard ring-offset-2 focus-visible:ring-[3px] data-[state=checked]:ring-2 disabled:cursor-not-allowed disabled:opacity-50'

type SwatchOption<V extends string = string> = {
  value: V
  label: string
  color: string
  disabled?: boolean
}

type SwatchPickerProps<V extends string = string> = PickerRootProps<V> & {
  options: SwatchOption<V>[]
}

/**
 * Color choice as a radiogroup of swatches (group/tag colors): arrow keys move
 * between swatches, the selected one shows the interactive ring and a check;
 * each swatch is named by its `label`.
 */
function SwatchPicker<V extends string = string>({
  options,
  className,
  columns,
  onValueChange,
  ...props
}: SwatchPickerProps<V>) {
  const box = layout(columns, 'gap-2.5')
  return (
    <RadioGroupPrimitive.Root
      data-slot="swatch-picker"
      orientation="horizontal"
      className={cn(box.className, className)}
      style={box.style}
      {...props}
    >
      {options.map((option) => (
        <RadioGroupPrimitive.Item
          key={option.value}
          value={option.value}
          aria-label={option.label}
          title={option.label}
          disabled={option.disabled}
          onClick={(event) => choose(event, option.value, onValueChange)}
          style={{ backgroundColor: option.color }}
          className={cn(OPTION, 'size-7 text-white')}
        >
          <RadioGroupPrimitive.Indicator>
            <CheckIcon aria-hidden className="size-4 drop-shadow-sm" />
          </RadioGroupPrimitive.Indicator>
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  )
}

type IconOption<V extends string = string> = {
  value: V
  label: string
  icon: React.ComponentType<{ className?: string }>
  disabled?: boolean
}

type IconPickerProps<V extends string = string> = PickerRootProps<V> & {
  options: IconOption<V>[]
}

/** Icon choice as a radiogroup of round icon buttons, same behavior as `SwatchPicker`. */
function IconPicker<V extends string = string>({
  options,
  className,
  columns,
  onValueChange,
  ...props
}: IconPickerProps<V>) {
  const box = layout(columns, 'gap-2')
  return (
    <RadioGroupPrimitive.Root
      data-slot="icon-picker"
      orientation="horizontal"
      className={cn(box.className, className)}
      style={box.style}
      {...props}
    >
      {options.map((option) => (
        <RadioGroupPrimitive.Item
          key={option.value}
          value={option.value}
          aria-label={option.label}
          title={option.label}
          disabled={option.disabled}
          onClick={(event) => choose(event, option.value, onValueChange)}
          className={cn(
            OPTION,
            'bg-muted text-muted-foreground hover:text-foreground data-[state=checked]:text-foreground size-9',
          )}
        >
          <span aria-hidden className="contents">
            <option.icon className="size-4" />
          </span>
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  )
}

export {
  IconPicker,
  SwatchPicker,
  type IconOption,
  type IconPickerProps,
  type SwatchOption,
  type SwatchPickerProps,
}
