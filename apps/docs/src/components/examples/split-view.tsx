'use client'

import { Button, SidePanel, SplitView } from '@cbrl/design'
import { PanelRight } from 'lucide-react'
import { useState } from 'react'

export function SplitViewExample() {
  const [open, setOpen] = useState(true)

  return (
    <div className="not-prose border-border-subtle my-6 h-[360px] overflow-hidden rounded-xl border">
      <SplitView
        open={open}
        defaultPanelSize="35"
        panel={
          <SidePanel title="Índice" onClose={() => setOpen(false)}>
            <ol className="text-ui text-muted-foreground flex flex-col gap-2 p-3">
              <li>1. Introdução</li>
              <li>2. Requisitos</li>
              <li>3. Arquitetura</li>
            </ol>
          </SidePanel>
        }
      >
        <div className="flex h-full flex-col items-start gap-3 p-4">
          <p className="text-ui text-muted-foreground">Conteúdo principal.</p>
          {open ? null : (
            <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
              <PanelRight data-icon="inline-start" />
              Abrir índice
            </Button>
          )}
        </div>
      </SplitView>
    </div>
  )
}
