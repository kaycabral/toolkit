import { TooltipProvider } from '@cbrl/design'
import { RootProvider } from 'fumadocs-ui/provider/next'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { ptBR } from '@/lib/translations'

import './global.css'

export const metadata: Metadata = {
  title: { default: '@cbrl/design', template: '%s · @cbrl/design' },
  description: 'Guia e catálogo do design system @cbrl/design.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <RootProvider i18n={{ locale: 'pt-BR', translations: ptBR }}>
          <TooltipProvider>{children}</TooltipProvider>
        </RootProvider>
      </body>
    </html>
  )
}
