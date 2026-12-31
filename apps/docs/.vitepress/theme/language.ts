import type { LocaleKey } from '../locales'

export type Translation = Exclude<LocaleKey, 'root'>

/**
 * Find the translation a reader would prefer over English, from the browser's
 * ordered language list. Returns null when English comes first or nothing fits.
 */
export function preferredTranslation(
  languages: readonly string[],
): Translation | null {
  for (const tag of languages) {
    const [language, ...rest] = tag.toLowerCase().split('-')
    switch (language) {
      case 'en':
        return null
      case 'ko':
      case 'ja':
      case 'es':
      case 'fr':
      case 'de':
        return language
      case 'pt':
        return 'pt-br'
      case 'zh':
        return !rest.includes('hans') &&
          rest.some((part) => ['hant', 'tw', 'hk', 'mo'].includes(part))
          ? 'zh-tw'
          : 'zh-cn'
    }
  }
  return null
}
