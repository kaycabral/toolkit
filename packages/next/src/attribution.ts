/**
 * Where a visit came from: search, social, an AI assistant, another site or a
 * tagged link. Isomorphic and cookieless; the answer lives in `sessionStorage`,
 * so it survives an OAuth redirect and dies with the tab.
 */

export const ARRIVAL_CHANNELS = [
  'ai',
  'search',
  'social',
  'referral',
  'campaign',
  'direct',
] as const

export type ArrivalChannel = (typeof ARRIVAL_CHANNELS)[number]

export type Arrival = {
  channel: ArrivalChannel
  /** A known name (`chatgpt`, `google`, `linkedin`), the `utm_source` or the referring host. */
  source: string
  /** `utm_medium`, when the link carries one. */
  medium: string | null
  /** `utm_campaign`, when the link carries one. */
  campaign: string | null
}

const STORAGE_KEY = 'cbrl:arrival'

/** What a tag may look like: a short slug, so no email or free text gets through. */
const TAG = /^[a-z0-9][a-z0-9._-]{0,63}$/

type KnownSource = readonly [name: string, channel: ArrivalChannel, hosts: readonly string[]]

/** First match wins, so the assistants come before the search engine they live under. */
const KNOWN_SOURCES: readonly KnownSource[] = [
  ['chatgpt', 'ai', ['chatgpt.com', 'chat.openai.com', 'openai.com']],
  ['claude', 'ai', ['claude.ai', 'claude.com']],
  ['perplexity', 'ai', ['perplexity.ai']],
  ['gemini', 'ai', ['gemini.google.com', 'bard.google.com']],
  ['copilot', 'ai', ['copilot.microsoft.com', 'copilot.cloud.microsoft', 'm365.cloud.microsoft']],
  ['grok', 'ai', ['grok.com', 'x.ai']],
  ['deepseek', 'ai', ['deepseek.com']],
  ['mistral', 'ai', ['chat.mistral.ai', 'mistral.ai']],
  ['meta-ai', 'ai', ['meta.ai']],
  ['kimi', 'ai', ['kimi.com', 'kimi.ai']],
  ['qwen', 'ai', ['qwen.ai']],
  ['duck-ai', 'ai', ['duck.ai']],
  ['you', 'ai', ['you.com']],
  ['poe', 'ai', ['poe.com']],
  ['phind', 'ai', ['phind.com']],
  ['bing', 'search', ['bing.com']],
  ['duckduckgo', 'search', ['duckduckgo.com']],
  ['yahoo', 'search', ['search.yahoo.com']],
  ['ecosia', 'search', ['ecosia.org']],
  ['brave', 'search', ['search.brave.com']],
  ['linkedin', 'social', ['linkedin.com', 'lnkd.in', 'com.linkedin.android']],
  ['instagram', 'social', ['instagram.com', 'com.instagram.android']],
  ['facebook', 'social', ['facebook.com', 'fb.com', 'com.facebook.katana']],
  ['whatsapp', 'social', ['whatsapp.com', 'wa.me', 'com.whatsapp']],
  ['x', 'social', ['x.com', 't.co', 'twitter.com']],
  ['youtube', 'social', ['youtube.com', 'youtu.be']],
  ['reddit', 'social', ['reddit.com', 'com.reddit.frontpage']],
  ['threads', 'social', ['threads.net', 'threads.com']],
  ['tiktok', 'social', ['tiktok.com']],
  ['telegram', 'social', ['telegram.org', 't.me', 'org.telegram.messenger']],
  ['github', 'referral', ['github.com']],
]

/** `google.com`, `google.com.br`, `google.co.uk`: the search page, not its other products. */
const GOOGLE_SEARCH = /^google\.(?:com?\.)?[a-z]{2,3}$/
const GOOGLE_APP = 'com.google.android.googlequicksearchbox'

/** Hops of a sign-in, never where someone came from. */
const SIGN_IN_HOSTS = ['accounts.google.com', 'appleid.apple.com', 'supabase.co']

function isHostOf(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`)
}

function tag(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const slug = value.trim().toLowerCase()
  return TAG.test(slug) ? slug : null
}

function hostOf(url: string): string | null {
  return URL.canParse(url) ? tag(new URL(url).hostname.replace(/^www\./, '')) : null
}

/** The channel and name of a host or of a `utm_source`; null when it is not a known one. */
function knownSource(value: string): Pick<Arrival, 'channel' | 'source'> | null {
  for (const [source, channel, hosts] of KNOWN_SOURCES) {
    if (value === source || hosts.some((host) => isHostOf(value, host))) return { channel, source }
  }
  if (value === 'google' || value === GOOGLE_APP || GOOGLE_SEARCH.test(value)) {
    return { channel: 'search', source: 'google' }
  }
  return null
}

/**
 * Classifies a landing from its URL and `document.referrer`. A `utm_source`
 * beats the referrer (in-app browsers often send none). Null when nothing
 * says where the visit came from: typed, bookmarked, a sign-in hop or the
 * site itself.
 */
export function classifyArrival(url: string, referrer: string): Arrival | null {
  if (!URL.canParse(url)) return null
  const { searchParams } = new URL(url)
  const medium = tag(searchParams.get('utm_medium'))
  const campaign = tag(searchParams.get('utm_campaign'))

  const utmSource = tag(searchParams.get('utm_source'))
  if (utmSource) {
    const known = knownSource(utmSource) ?? { channel: 'campaign' as const, source: utmSource }
    return { ...known, medium, campaign }
  }

  const host = hostOf(referrer)
  if (!host || host === hostOf(url)) return null
  if (SIGN_IN_HOSTS.some((domain) => isHostOf(host, domain))) return null
  const known = knownSource(host) ?? { channel: 'referral' as const, source: host }
  return { ...known, medium, campaign }
}

function isChannel(value: unknown): value is ArrivalChannel {
  return ARRIVAL_CHANNELS.some((channel) => channel === value)
}

/** An `Arrival` from untrusted input (storage, a server action's argument), or null. */
export function parseArrival(value: unknown): Arrival | null {
  if (typeof value !== 'object' || value === null) return null
  if (!('channel' in value) || !('source' in value)) return null
  const source = tag(value.source)
  if (!isChannel(value.channel) || !source) return null
  return {
    channel: value.channel,
    source,
    medium: 'medium' in value ? tag(value.medium) : null,
    campaign: 'campaign' in value ? tag(value.campaign) : null,
  }
}

/** The stored answer: an arrival, null (a visit from nowhere known) or undefined (not stored). */
function stored(): Arrival | null | undefined {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    return raw === null ? undefined : parseArrival(JSON.parse(raw))
  } catch {
    return undefined
  }
}

/** The answer of a page whose storage is blocked: the tags may have left its URL since. */
const unstored = new WeakMap<object, Arrival | null>()

/**
 * Browser only. Where this tab's visit came from, decided on its first page and
 * remembered until the tab closes: later navigations and the way back from a
 * sign-in do not change it.
 */
export function currentArrival(): Arrival | null {
  const known = stored()
  if (known !== undefined) return known
  const remembered = unstored.get(window)
  if (remembered !== undefined) return remembered
  const arrival = classifyArrival(window.location.href, document.referrer)
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(arrival))
  } catch {
    // Storage is blocked: the answer holds for this page only.
    unstored.set(window, arrival)
  }
  return arrival
}

/** The search string without its `utm_*` tags; the rest keeps its exact spelling. */
export function withoutTags(search: string): string {
  const pairs = search.replace(/^\?/, '').split('&')
  const kept = pairs.filter((pair) => !pair.toLowerCase().startsWith('utm_'))
  if (kept.length === pairs.length) return search
  return kept.length > 0 ? `?${kept.join('&')}` : ''
}

/**
 * Browser only. Remembers the arrival, then takes the `utm_*` tags off the
 * address bar, so a copied or bookmarked link does not credit this origin again.
 * The null state lets Next.js keep its own history entry and learn the new URL.
 */
export function cleanAddressBar(): void {
  currentArrival()
  const { origin, pathname, search, hash } = window.location
  const clean = withoutTags(search)
  if (clean !== search) {
    window.history.replaceState(null, '', `${origin}${pathname}${clean}${hash}`)
  }
}
