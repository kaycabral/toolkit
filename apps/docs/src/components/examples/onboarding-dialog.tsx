'use client'

import { Button, OnboardingDialog, SetupRow } from '@cbrl/design'
import { CalendarDays, Mail, Sparkles } from 'lucide-react'
import { useState } from 'react'

const STEPS = 2

export function OnboardingDialogExample() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)

  const next = () => {
    if (step + 1 < STEPS) {
      setStep(step + 1)
      return
    }
    setOpen(false)
    setStep(0)
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Abrir onboarding
      </Button>
      <OnboardingDialog
        open={open}
        onOpenChange={setOpen}
        illustration={<Sparkles aria-hidden className="text-muted-foreground size-10" />}
        title={step === 0 ? 'Seu assistente de reuniões' : 'Conecte suas contas'}
        description={
          step === 0
            ? 'Resumos e próximos passos de cada reunião, sem anotar nada.'
            : 'Conecte o calendário para saber quando entrar.'
        }
        steps={{ count: STEPS, current: step }}
        cta={{ label: step + 1 < STEPS ? 'Continuar' : 'Concluir', onSelect: next }}
        showCloseButton
      >
        {step === 1 ? (
          <>
            <SetupRow
              icon={<CalendarDays />}
              title="Google Calendar"
              description="Lê seus eventos"
              action={
                <Button size="sm" variant="outline">
                  Conectar
                </Button>
              }
            />
            <SetupRow
              icon={<Mail />}
              title="E-mail"
              action={
                <Button size="sm" variant="outline">
                  Conectar
                </Button>
              }
            />
          </>
        ) : null}
      </OnboardingDialog>
    </>
  )
}
