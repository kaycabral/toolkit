'use client'

import {
  Button,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
  useCommandShortcut,
} from '@cbrl/design'
import { CalendarPlus, Settings, UserPlus } from 'lucide-react'

export function CommandDialogExample() {
  const [open, setOpen] = useCommandShortcut()

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Abrir paleta
        <CommandShortcut>⌘K</CommandShortcut>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Buscar ação ou página…" />
        <CommandList>
          <CommandEmpty>Nada encontrado.</CommandEmpty>
          <CommandGroup heading="Ações">
            <CommandItem onSelect={() => setOpen(false)}>
              <CalendarPlus />
              Novo agendamento
            </CommandItem>
            <CommandItem onSelect={() => setOpen(false)}>
              <UserPlus />
              Novo cliente
            </CommandItem>
            <CommandItem onSelect={() => setOpen(false)}>
              <Settings />
              Configurações
              <CommandShortcut>⌘,</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
        <CommandFooter>↑↓ navegar · ↵ abrir · Esc fechar</CommandFooter>
      </CommandDialog>
    </>
  )
}
