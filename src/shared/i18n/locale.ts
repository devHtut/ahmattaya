import { english } from './en.ts'

export type Locale = 'my' | 'en'
export const LANGUAGE_STORAGE_KEY = 'ahmattaya.language'
const listeners = new Set<() => void>()
const sourceByEnglish = new Map(
  Object.entries(english).map(([source, value]) => [value, source]),
)

export function readLocale(storage?: Pick<Storage, 'getItem'>): Locale {
  try {
    return storage?.getItem(LANGUAGE_STORAGE_KEY) === 'en' ? 'en' : 'my'
  } catch {
    return 'my'
  }
}
function initialLocale(): Locale {
  try {
    return typeof window === 'undefined'
      ? 'my'
      : readLocale(window.localStorage)
  } catch {
    return 'my'
  }
}
let locale: Locale = initialLocale()
export const getLocale = () => locale
export function subscribeLocale(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
export function setLocale(next: Locale) {
  if (next !== 'en' && next !== 'my') return
  locale = next
  try {
    if (typeof window !== 'undefined')
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next)
  } catch {
    /* Still usable without persistence. */
  }
  updateDocumentLanguage()
  listeners.forEach((listener) => listener())
}
export function updateDocumentLanguage() {
  if (typeof document === 'undefined') return
  document.documentElement.lang = locale
  document.title =
    locale === 'en' ? 'AhMatTaYa · Cards made with love' : 'အမှတ်တရ · AhMatTaYa'
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute(
      'content',
      locale === 'en'
        ? 'Create personal digital greeting cards, wedding invitations and memories for the people you love.'
        : 'ချစ်ရသူတွေအတွက် အမှတ်တရ ဒစ်ဂျစ်တယ် ဆုတောင်းကတ်များ ဖန်တီးပါ။',
    )
}

/** Only call for application copy, never for user-authored card content. */
export function t(
  source: string,
  values: readonly (string | number)[] = [],
  language: Locale = locale,
): string {
  // Existing system notices can follow a language change too.
  const key = Object.hasOwn(english, source)
    ? source
    : (sourceByEnglish.get(source) ?? source)
  const text = language === 'en' ? (english[key] ?? source) : key
  // A single pass keeps placeholder-like text inside a person's message literal.
  return text.replace(/\{(\d+)\}/g, (match, index: string) =>
    String(values[Number(index)] ?? match),
  )
}
