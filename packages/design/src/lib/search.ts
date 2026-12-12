/**
 * Text as a search compares it: lowercase, without diacritics and trimmed, so
 * "aparencia" finds "Aparência" and "joao" finds "João". Digits and
 * punctuation stay.
 */
export function normalizeSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
}
