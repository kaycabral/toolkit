'use client'

import { IconPicker } from '@cbrl/design'
import { Briefcase, Heart, Home, Plane, ShoppingCart } from 'lucide-react'

const OPTIONS = [
  { value: 'home', label: 'Casa', icon: Home },
  { value: 'work', label: 'Trabalho', icon: Briefcase },
  { value: 'travel', label: 'Viagem', icon: Plane },
  { value: 'shopping', label: 'Compras', icon: ShoppingCart },
  { value: 'health', label: 'Saúde', icon: Heart, disabled: true },
]

export function IconPickerExample() {
  return <IconPicker aria-label="Ícone" options={OPTIONS} defaultValue="home" />
}
