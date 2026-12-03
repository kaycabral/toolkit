'use client'

import { RefreshCwIcon } from 'lucide-react'
import * as React from 'react'

import { cn } from '../lib/cn'

const THRESHOLD = 64
const MAX_PULL = 96
const RESISTANCE = 0.5

type PullToRefreshProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  onRefresh: () => Promise<void>
  disabled?: boolean
  scrollRef?: React.RefObject<HTMLElement | null>
  refreshingLabel?: string
  children: React.ReactNode
}

function findScrollParent(node: HTMLElement | null): HTMLElement | null {
  let el = node?.parentElement ?? null
  while (el) {
    const { overflowY } = getComputedStyle(el)
    if (overflowY === 'auto' || overflowY === 'scroll') return el
    el = el.parentElement
  }
  return document.documentElement
}

function PullToRefresh({
  onRefresh,
  disabled = false,
  scrollRef,
  refreshingLabel = 'Atualizando…',
  className,
  children,
  ...props
}: PullToRefreshProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [pull, setPull] = React.useState(0)
  const [refreshing, setRefreshing] = React.useState(false)
  const [dragging, setDragging] = React.useState(false)
  const onRefreshRef = React.useRef(onRefresh)
  onRefreshRef.current = onRefresh
  const refreshingRef = React.useRef(false)

  React.useEffect(() => {
    const root = rootRef.current
    if (!root || disabled) return
    let startY: number | null = null
    let distance = 0
    let active = false

    const scroller = () => scrollRef?.current ?? findScrollParent(root)

    const onStart = (event: TouchEvent) => {
      if (refreshingRef.current || event.touches.length !== 1) return
      startY = (scroller()?.scrollTop ?? 0) <= 0 ? event.touches[0]!.clientY : null
      distance = 0
      active = false
    }

    const onMove = (event: TouchEvent) => {
      if (startY === null) return
      const delta = event.touches[0]!.clientY - startY
      if (!active && (delta <= 0 || (scroller()?.scrollTop ?? 0) > 0)) {
        startY = null
        return
      }
      active = true
      if (event.cancelable) event.preventDefault()
      distance = Math.min(Math.max(delta * RESISTANCE, 0), MAX_PULL)
      setDragging(true)
      setPull(distance)
    }

    const onEnd = () => {
      if (startY === null) return
      startY = null
      setDragging(false)
      if (!active) return
      active = false
      if (distance < THRESHOLD) {
        setPull(0)
        return
      }
      refreshingRef.current = true
      setRefreshing(true)
      setPull(THRESHOLD)
      new Promise<void>((resolve) => resolve(onRefreshRef.current()))
        .catch(() => undefined)
        .finally(() => {
          refreshingRef.current = false
          setRefreshing(false)
          setPull(0)
        })
    }

    root.addEventListener('touchstart', onStart, { passive: true })
    root.addEventListener('touchmove', onMove, { passive: false })
    root.addEventListener('touchend', onEnd, { passive: true })
    root.addEventListener('touchcancel', onEnd, { passive: true })
    return () => {
      root.removeEventListener('touchstart', onStart)
      root.removeEventListener('touchmove', onMove)
      root.removeEventListener('touchend', onEnd)
      root.removeEventListener('touchcancel', onEnd)
    }
  }, [disabled, scrollRef])

  const progress = Math.min(pull / THRESHOLD, 1)
  const visible = pull > 0 || refreshing

  return (
    <div ref={rootRef} data-slot="pull-to-refresh" className={cn('relative', className)} {...props}>
      {visible && (
        <div
          aria-hidden={!refreshing}
          className={cn(
            'pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center',
            !dragging && 'transition-transform duration-200 motion-reduce:transition-none',
          )}
          style={{ transform: `translateY(${pull - 40}px)` }}
        >
          <span
            className="bg-popover text-muted-foreground flex size-8 items-center justify-center rounded-full border shadow-sm"
            style={{ opacity: refreshing ? 1 : progress }}
          >
            <RefreshCwIcon
              className={cn('size-4', refreshing && 'animate-spin motion-reduce:animate-none')}
              style={refreshing ? undefined : { transform: `rotate(${progress * 270}deg)` }}
            />
          </span>
        </div>
      )}
      <span role="status" aria-live="polite" className="sr-only">
        {refreshing ? refreshingLabel : ''}
      </span>
      <div
        className={cn(
          !dragging && 'transition-transform duration-200 motion-reduce:transition-none',
        )}
        style={pull > 0 ? { transform: `translateY(${pull}px)` } : undefined}
      >
        {children}
      </div>
    </div>
  )
}

export { PullToRefresh, type PullToRefreshProps }
