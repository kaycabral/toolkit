import { getColorTokens } from '@/lib/tokens'

type Swatch = { name: string; note?: string }

function Chip({ value, label }: { value: string | undefined; label: string }) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <span
        aria-hidden
        className="border-border size-8 shrink-0 rounded-md border"
        style={{ background: value ?? 'transparent' }}
      />
      <span className="min-w-0">
        <span className="text-muted-foreground block text-xs">{label}</span>
        <code className="block truncate text-xs">{value ?? '—'}</code>
      </span>
    </div>
  )
}

/** Light and dark values of each token, read from the DS's own tokens.css. */
export function ColorTokens({ tokens }: { tokens: Swatch[] }) {
  const { light, dark } = getColorTokens()
  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border">
      {tokens.map(({ name, note }) => (
        <div
          key={name}
          className="bg-card flex flex-col gap-3 border-b p-3 last:border-b-0 md:flex-row md:items-center"
        >
          <div className="md:w-56 md:shrink-0">
            <code className="text-ui font-medium">--{name}</code>
            {note ? <p className="text-muted-foreground mt-0.5 text-xs">{note}</p> : null}
          </div>
          <div className="flex flex-1 gap-4">
            <Chip value={light[name]} label="Light" />
            <Chip value={dark[name] ?? light[name]} label="Dark" />
          </div>
        </div>
      ))}
    </div>
  )
}
