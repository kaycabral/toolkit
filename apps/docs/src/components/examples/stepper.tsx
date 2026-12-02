'use client'

import { Button, Stepper } from '@cbrl/design'
import { useState } from 'react'

const STEPS = ['Negócio', 'Serviços', 'Equipe', 'Revisão'] as const

export function StepperExample() {
  const [active, setActive] = useState(1)

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Stepper steps={STEPS} activeIndex={active} onStepSelect={setActive} />
      <div className="flex justify-end gap-2">
        <Button
          variant="outline"
          disabled={active === 0}
          onClick={() => setActive((i) => Math.max(0, i - 1))}
        >
          Voltar
        </Button>
        <Button
          disabled={active === STEPS.length - 1}
          onClick={() => setActive((i) => Math.min(STEPS.length - 1, i + 1))}
        >
          Continuar
        </Button>
      </div>
    </div>
  )
}
