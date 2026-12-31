import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react'
import type * as React from 'react'

import { cn } from '../lib/cn'
import { Card } from './card'
import { InfoHint } from './info-hint'

/*
 * A dashboard metric (KPI): what it is, its value, and how it moved. The
 * trend's tone says whether the move is good (`positive`) or bad (`negative`)
 * — a cost going up is negative though the arrow points up.
 */

export type StatTrend = {
  direction: 'up' | 'down' | 'flat'
  /** e.g. "+12% vs. mês passado". */
  label: React.ReactNode
  tone?: 'positive' | 'negative' | 'neutral'
}

const TREND_ICON = { up: ArrowUpRight, down: ArrowDownRight, flat: ArrowRight } as const

const TONE_CLASS = {
  positive: 'text-positive',
  negative: 'text-negative',
  neutral: 'text-muted-foreground',
} as const

export function StatCard({
  label,
  value,
  trend,
  hint,
  icon: Icon,
  info,
  action,
  className,
}: {
  label: React.ReactNode
  value: React.ReactNode
  trend?: StatTrend
  /** A line under the value (what it counts, its period). */
  hint?: React.ReactNode
  /** Small icon beside the label. */
  icon?: React.ComponentType<{ className?: string }>
  /** How the value is worked out and where it comes from, behind an "i" by the label. */
  info?: React.ReactNode
  /** A control at the card's top right corner, where the value's width never moves it. */
  action?: React.ReactNode
  className?: string
}) {
  const TrendIcon = trend ? TREND_ICON[trend.direction] : null
  return (
    <Card data-slot="stat-card" className={cn('relative gap-1 p-4', className)}>
      <div className="text-muted-foreground flex items-center gap-2 text-sm">
        {Icon ? <Icon className="size-4" aria-hidden /> : null}
        <span>{label}</span>
        {info ? <InfoHint className="-ml-1">{info}</InfoHint> : null}
      </div>
      {action ? (
        <div data-slot="stat-card-action" className="absolute top-2 right-2">
          {action}
        </div>
      ) : null}
      <div className="text-2xl font-semibold tracking-tight tabular-nums">{value}</div>
      {trend && TrendIcon ? (
        <div data-slot="stat-card-trend" className="flex items-center gap-1 text-sm">
          <TrendIcon className={cn('size-4', TONE_CLASS[trend.tone ?? 'neutral'])} aria-hidden />
          <span className={TONE_CLASS[trend.tone ?? 'neutral']}>{trend.label}</span>
        </div>
      ) : null}
      {hint ? <div className="text-muted-foreground text-xs">{hint}</div> : null}
    </Card>
  )
}
