/** Locale cookie'sini o'rnatadi (next-intl request.ts shuni o'qiydi). Komponentdan tashqarida. */
export function setLocaleCookie(code: string): void {
  document.cookie = `locale=${code}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
}
