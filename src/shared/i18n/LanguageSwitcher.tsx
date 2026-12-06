import { useLocale } from './useLocale'
import { useEffect } from 'react'
import { setLocale, updateDocumentLanguage } from './locale'

export function LanguageSwitcher() {
  const locale = useLocale()
  useEffect(updateDocumentLanguage, [locale])
  return (
    <label className="language-switcher">
      <span aria-hidden="true">🌐</span>
      <select
        aria-label="Language / ဘာသာစကား"
        value={locale}
        onChange={(event) =>
          setLocale(event.target.value === 'en' ? 'en' : 'my')
        }
      >
        <option value="my">မြန်မာ + English</option>
        <option value="en">English</option>
      </select>
    </label>
  )
}
