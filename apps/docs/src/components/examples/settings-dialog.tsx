'use client'

import {
  AccountSettings,
  Button,
  SettingsDialog,
  SettingsEmpty,
  SettingsGroup,
  SettingsItem,
  Switch,
  ThemeSetting,
  type SettingsDialogSection,
} from '@cbrl/design'
import { Bell, CircleUser, Palette, Plug } from 'lucide-react'
import { useState } from 'react'

type Key = 'conta' | 'aparencia' | 'notificacoes' | 'conexoes'

const SECTIONS: readonly SettingsDialogSection<Key>[] = [
  { key: 'conta', label: 'Conta', icon: CircleUser, group: 'conta', keywords: ['perfil'] },
  { key: 'aparencia', label: 'Aparência', icon: Palette, group: 'app', keywords: ['tema'] },
  { key: 'notificacoes', label: 'Notificações', icon: Bell, group: 'app' },
  { key: 'conexoes', label: 'Conexões', icon: Plug, group: 'produto', keywords: ['integração'] },
]

const ACCOUNT = { name: 'Ada Lovelace', email: 'ada@exemplo.com', avatarUrl: null }

export function SettingsDialogExample() {
  const [open, setOpen] = useState(false)
  const [section, setSection] = useState<Key>('conta')

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Abrir configurações
      </Button>
      <SettingsDialog
        open={open}
        onOpenChange={setOpen}
        sections={SECTIONS}
        value={section}
        onValueChange={setSection}
        account={{ name: ACCOUNT.name, secondary: ACCOUNT.email, section: 'conta' }}
        appearance="aparencia"
      >
        {section === 'conta' && <AccountSettings account={ACCOUNT} />}
        {section === 'aparencia' && (
          <SettingsGroup title="Geral">
            <SettingsItem label="Tema" description="Sistema, claro ou escuro.">
              <ThemeSetting />
            </SettingsItem>
          </SettingsGroup>
        )}
        {section === 'notificacoes' && (
          <SettingsGroup title="E-mail">
            <SettingsItem label="Resumo semanal" htmlFor="notif-weekly">
              <Switch id="notif-weekly" defaultChecked />
            </SettingsItem>
            <SettingsItem label="Novidades do produto" htmlFor="notif-news">
              <Switch id="notif-news" />
            </SettingsItem>
          </SettingsGroup>
        )}
        {section === 'conexoes' && (
          <SettingsGroup
            title="Conexões"
            listLabel="Conexões"
            action={
              <Button size="sm" variant="outline">
                Adicionar
              </Button>
            }
          >
            <SettingsEmpty>Nenhuma conexão ainda.</SettingsEmpty>
          </SettingsGroup>
        )}
      </SettingsDialog>
    </>
  )
}
