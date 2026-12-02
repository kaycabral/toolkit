'use client'

import { Button, CreateDialog, Field, FieldLabel, Input, Textarea } from '@cbrl/design'
import { Plus } from 'lucide-react'
import { useState } from 'react'

export function CreateDialogExample() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus data-icon="inline-start" />
        Novo projeto
      </Button>
      <CreateDialog
        open={open}
        onOpenChange={setOpen}
        title="Criar projeto"
        description="Dê um nome ao projeto; o resto pode vir depois."
        canSubmit={name.trim().length > 0}
        onSubmit={() => {
          setName('')
          setOpen(false)
        }}
      >
        <Field>
          <FieldLabel htmlFor="create-name">Nome</FieldLabel>
          <Input
            id="create-name"
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex.: Reforma da cozinha"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="create-description">Descrição</FieldLabel>
          <Textarea id="create-description" name="description" />
        </Field>
      </CreateDialog>
    </>
  )
}
