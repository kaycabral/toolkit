import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type * as React from 'react'

import { cn } from '../lib/cn'

/**
 * Horizontal page container: centers content, caps its width and (optionally)
 * applies the horizontal gutter. Vertical spacing is the caller's job.
 *
 * Widths: `prose` 840px · `sm` 1120px · `md` 1200px · `lg` 1280px · `xl` 1600px.
 * Gutters: `none` · `sm` / `md` (px-4 → md:px-6, the same as `Main`: one edge for every app);
 * phones get the Claude app's 16px gutter.
 */
const containerVariants = cva('mx-auto w-full', {
  variants: {
    size: {
      prose: 'max-w-[840px]',
      sm: 'max-w-[1120px]',
      md: 'max-w-[1200px]',
      lg: 'max-w-[1280px]',
      xl: 'max-w-[1600px]',
    },
    gutter: {
      none: '',
      sm: 'px-4 md:px-6',
      md: 'px-4 md:px-6',
    },
  },
  defaultVariants: { size: 'md', gutter: 'none' },
})

type ContainerProps = React.ComponentProps<'div'> &
  VariantProps<typeof containerVariants> & {
    /** Render the single child (e.g. `<main>`, `<section>`) with the container classes. */
    asChild?: boolean
  }

function Container({ className, size, gutter, asChild = false, ...props }: ContainerProps) {
  const Comp = asChild ? Slot.Root : 'div'
  return (
    <Comp
      data-slot="container"
      data-size={size ?? 'md'}
      className={cn(containerVariants({ size, gutter }), className)}
      {...props}
    />
  )
}

export { Container, containerVariants, type ContainerProps }
