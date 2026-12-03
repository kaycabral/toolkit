import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { resetInstallPromptForTests, useInstallPrompt } from './use-install-prompt'

afterEach(() => {
  act(() => resetInstallPromptForTests())
})

describe('useInstallPrompt', () => {
  it('install() is a no-op without a captured prompt', async () => {
    const { result } = renderHook(() => useInstallPrompt())
    expect(result.current.method).toBeNull()
    await expect(result.current.install()).resolves.toBe(false)
  })
})
