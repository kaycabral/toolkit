'use client'

import { Banner, BannerDescription, BannerTitle, Button } from '@cbrl/design'
import { Info } from 'lucide-react'
import { useState } from 'react'

export function BannerDismissExample() {
  const [visible, setVisible] = useState(true)

  if (!visible) {
    return (
      <Button variant="outline" size="sm" onClick={() => setVisible(true)}>
        Mostrar de novo
      </Button>
    )
  }

  return (
    <Banner
      tone="info"
      onDismiss={() => setVisible(false)}
      action={
        <Button size="sm" variant="outline">
          Conectar
        </Button>
      }
    >
      <Info />
      <BannerTitle>Conecte sua agenda</BannerTitle>
      <BannerDescription>Os horários ocupados aparecem automaticamente.</BannerDescription>
    </Banner>
  )
}
