import { Button, Card, CardDescription, CardHeader, CardTitle } from '@cbrl/design'
import { HomeLayout } from 'fumadocs-ui/layouts/home'
import Link from 'next/link'

import { baseOptions } from '@/lib/layout.shared'

const sections = [
  {
    href: '/docs/fundamentos/cores',
    title: 'Fundamentos',
    description: 'Cores, tipografia, espaçamento, raio, sombras, motion e camadas.',
  },
  {
    href: '/docs/componentes',
    title: 'Componentes',
    description: 'Cada componente exportado, com exemplos ao vivo, estados e acessibilidade.',
  },
  {
    href: '/docs/padroes',
    title: 'Padrões',
    description: 'App shell, coleções, detalhe, diálogos, configurações, login e ⌘K.',
  },
  {
    href: '/docs/guias/migracao',
    title: 'Guias',
    description: 'Como adotar uma versão nova do DS e como contribuir com componentes.',
  },
] as const

export default function HomePage() {
  return (
    <HomeLayout {...baseOptions()}>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-12 px-4 py-16 sm:px-6">
        <section className="flex flex-col items-start gap-4">
          <p className="text-muted-foreground text-ui font-medium">Design system da cbrl</p>
          <h1 className="font-display text-hero font-semibold">@cbrl/design</h1>
          <p className="text-body text-muted-foreground max-w-2xl">
            Tokens, componentes e padrões de tela compartilhados por todos os apps — Radix +
            Tailwind v4, com o claude.ai como referência visual.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/docs">Começar</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/docs/componentes">Ver componentes</Link>
            </Button>
          </div>
        </section>
        <section className="grid gap-4 sm:grid-cols-2">
          {sections.map((s) => (
            <Link key={s.href} href={s.href} className="rounded-xl focus-visible:outline-2">
              <Card className="hover:bg-accent h-full transition-colors">
                <CardHeader>
                  <CardTitle>{s.title}</CardTitle>
                  <CardDescription>{s.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </section>
      </main>
    </HomeLayout>
  )
}
