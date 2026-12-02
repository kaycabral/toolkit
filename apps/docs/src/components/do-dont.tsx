import { Check, X } from 'lucide-react'
import type { ReactNode } from 'react'

/** Side-by-side "Faça / Evite" guidance. */
export function DoDont({ children }: { children: ReactNode }) {
  return <div className="not-prose my-6 grid gap-4 sm:grid-cols-2">{children}</div>
}

function Rule({ kind, children }: { kind: 'do' | 'dont'; children: ReactNode }) {
  const isDo = kind === 'do'
  return (
    <div className="bg-card border-border-subtle rounded-xl border p-4 shadow-sm">
      <p
        className={
          isDo
            ? 'text-success mb-2 flex items-center gap-1.5 text-sm font-semibold'
            : 'text-destructive mb-2 flex items-center gap-1.5 text-sm font-semibold'
        }
      >
        {isDo ? <Check aria-hidden className="size-4" /> : <X aria-hidden className="size-4" />}
        {isDo ? 'Faça' : 'Evite'}
      </p>
      <div className="text-ui text-muted-foreground [&_code]:text-foreground space-y-2">
        {children}
      </div>
    </div>
  )
}

export function Do({ children }: { children: ReactNode }) {
  return <Rule kind="do">{children}</Rule>
}

export function Dont({ children }: { children: ReactNode }) {
  return <Rule kind="dont">{children}</Rule>
}
