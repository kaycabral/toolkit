'use client'

import { CheckIcon } from 'lucide-react'
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import type * as React from 'react'

import { cn } from '../lib/cn'

type PickerRootProps = Omit<
  React.ComponentProps<typeof RadioGroupPrimitive.Root>,
  'children' | 'orientation'
> & {
  /** Accessible name of the group ("Cor do grupo"). */
  'aria-label'?: string
}

// Ring in the interactive accent around the selected option; focus ring on keyboard.
const OPTION =
  'ring-offset-background focus-visible:ring-ring/50 data-[state=checked]:ring-interactive relative flex shrink-0 items-center justify-center rounded-full outline-none transition-[box-shadow,transform] duration-150 ease-standard ring-offset-2 focus-visible:ring-[3px] data-[state=checked]:ring-2 disabled:cursor-not-allowed disabled:opacity-50'

type SwatchOption = { value: string; label: string; color: string; disabled?: boolean }

type SwatchPickerProps = PickerRootProps & { options: SwatchOption[] }

/**
 * Color choice as a radiogroup of swatches (group/tag colors): arrow keys move
 * between swatches, the selected one shows the interactive ring and a check;
 * each swatch is named by its `label`.
 */
function SwatchPicker({ options, className, ...props }: SwatchPickerProps) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="swatch-picker"
      orientation="horizontal"
      className={cn('flex flex-wrap gap-2.5 p-1', className)}
      {...props}
    >
      {options.map((option) => (
        <RadioGroupPrimitive.Item
          key={option.value}
          value={option.value}
          aria-label={option.label}
          title={option.label}
          disabled={option.disabled}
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

type IconOption = {
  value: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  disabled?: boolean
}

type IconPickerProps = PickerRootProps & { options: IconOption[] }

/** Icon choice as a radiogroup of round icon buttons, same behavior as `SwatchPicker`. */
function IconPicker({ options, className, ...props }: IconPickerProps) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="icon-picker"
      orientation="horizontal"
      className={cn('flex flex-wrap gap-2 p-1', className)}
      {...props}
    >
      {options.map((option) => (
        <RadioGroupPrimitive.Item
          key={option.value}
          value={option.value}
          aria-label={option.label}
          title={option.label}
          disabled={option.disabled}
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
