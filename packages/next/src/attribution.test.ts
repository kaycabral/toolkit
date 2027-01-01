import { afterEach, describe, expect, it, vi } from 'vitest'

import { classifyArrival, currentArrival, parseArrival, withoutTags } from './attribution'

const URL_ = 'https://www.app.example/'
const untagged = { medium: null, campaign: null }

function stubBrowser(href: string, referrer: string, storage: Partial<Storage> = memory()): void {
  vi.stubGlobal('window', { location: { href }, sessionStorage: storage })
  vi.stubGlobal('document', { referrer })
}

function memory(): Pick<Storage, 'getItem' | 'setItem'> {
  const items = new Map<string, string>()
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
  }
}

afterEach(() => vi.unstubAllGlobals())

describe('classifyArrival', () => {
  it.each([
    ['https://chatgpt.com/', 'ai', 'chatgpt'],
    ['https://claude.ai/chat/1', 'ai', 'claude'],
    ['https://www.perplexity.ai/search', 'ai', 'perplexity'],
    ['https://gemini.google.com/app', 'ai', 'gemini'],
    ['https://copilot.microsoft.com/', 'ai', 'copilot'],
    ['https://www.google.com/', 'search', 'google'],
    ['https://www.google.com.br/', 'search', 'google'],
    ['android-app://com.google.android.googlequicksearchbox/', 'search', 'google'],
    ['https://www.bing.com/', 'search', 'bing'],
    ['https://www.linkedin.com/', 'social', 'linkedin'],
    ['android-app://com.linkedin.android/', 'social', 'linkedin'],
    ['https://l.instagram.com/', 'social', 'instagram'],
    ['https://t.co/abc', 'social', 'x'],
    ['https://github.com/someone/repo', 'referral', 'github'],
    ['https://blog.example.org/post', 'referral', 'blog.example.org'],
    ['https://docs.google.com/', 'referral', 'docs.google.com'],
    ['https://notchatgpt.com/', 'referral', 'notchatgpt.com'],
  ])('reads %s as %s / %s', (referrer, channel, source) => {
    expect(classifyArrival(URL_, referrer)).toEqual({ channel, source, ...untagged })
  })

  it.each([
    '',
    'not a url',
    'https://app.example/login',
    'https://accounts.google.com/',
    'https://ref.supabase.co/auth/v1/callback',
  ])('says nothing for %j', (referrer) => {
    expect(classifyArrival(URL_, referrer)).toBeNull()
  })

  it('lets the tags of the link win over the referrer', () => {
    const url = `${URL_}?utm_source=LinkedIn&utm_medium=profile&utm_campaign=launch`
    expect(classifyArrival(url, 'https://github.com/')).toEqual({
      channel: 'social',
      source: 'linkedin',
      medium: 'profile',
      campaign: 'launch',
    })
  })

  it('knows the tag ChatGPT adds and keeps an unknown source as a campaign', () => {
    expect(classifyArrival(`${URL_}?utm_source=chatgpt.com`, '')).toMatchObject({
      channel: 'ai',
      source: 'chatgpt',
    })
    expect(classifyArrival(`${URL_}?utm_source=newsletter`, '')).toMatchObject({
      channel: 'campaign',
      source: 'newsletter',
    })
  })

  it('drops tags that are not a short slug, such as an email', () => {
    expect(classifyArrival(`${URL_}?utm_source=jane%40example.com`, '')).toBeNull()
    expect(classifyArrival(`${URL_}?utm_source=x&utm_campaign=a%20b`, '')).toMatchObject({
      campaign: null,
    })
  })

  it('says nothing for an unparseable page url', () => {
    expect(classifyArrival('::', 'https://github.com/')).toBeNull()
  })
})

describe('parseArrival', () => {
  it('accepts an arrival, with or without tags', () => {
    const arrival = { channel: 'ai', source: 'claude', medium: 'chat', campaign: 'x' }
    expect(parseArrival(arrival)).toEqual(arrival)
    expect(parseArrival({ channel: 'direct', source: 'direct' })).toEqual({
      channel: 'direct',
      source: 'direct',
      ...untagged,
    })
  })

  it.each([
    null,
    'ai',
    {},
    { channel: 'ai' },
    { channel: 'nope', source: 'x' },
    { channel: 'ai', source: 'a b' },
    { channel: 'ai', source: 1 },
  ])('refuses %j', (value) => {
    expect(parseArrival(value)).toBeNull()
  })
})

describe('currentArrival', () => {
  it('keeps the first answer for the whole tab', () => {
    const storage = memory()
    stubBrowser(URL_, 'https://chatgpt.com/', storage)
    expect(currentArrival()).toMatchObject({ source: 'chatgpt' })
    stubBrowser(`${URL_}painel`, 'https://github.com/', storage)
    expect(currentArrival()).toMatchObject({ source: 'chatgpt' })
  })

  it('remembers that a visit came from nowhere known', () => {
    const storage = memory()
    stubBrowser(URL_, '', storage)
    expect(currentArrival()).toBeNull()
    stubBrowser(URL_, 'https://github.com/', storage)
    expect(currentArrival()).toBeNull()
  })

  it('still answers when storage is blocked', () => {
    const blocked = (): never => {
      throw new Error('blocked')
    }
    stubBrowser(URL_, 'https://github.com/', { getItem: blocked, setItem: blocked })
    expect(currentArrival()).toMatchObject({ source: 'github' })
    window.location.href = `${URL_}?utm_source=linkedin`
    expect(currentArrival()).toMatchObject({ source: 'github' })
  })
})

describe('withoutTags', () => {
  it.each([
    ['?utm_source=linkedin&utm_medium=profile', ''],
    ['?q=a%20b&utm_source=x&page=2', '?q=a%20b&page=2'],
    ['?UTM_Source=x&q=1+2', '?q=1+2'],
    ['?q=utm_source', '?q=utm_source'],
    ['?a&&b', '?a&&b'],
    ['', ''],
  ])('turns %j into %j', (search, clean) => {
    expect(withoutTags(search)).toBe(clean)
  })
})
