import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";

export const SUPPORTED_LOCALES = ["uz", "ru", "en"] as const;
export type AppLocale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: AppLocale = "uz";
export const LOCALE_COOKIE = "locale";

/**
 * next-intl — locale-routing'siz rejim (URL'da [locale] segmenti yo'q).
 * Locale `locale` cookie'dan o'qiladi (lang-toggle o'rnatadi), aks holda default uz.
 */
export default getRequestConfig(async () => {
  const store = await cookies();
  const fromCookie = store.get(LOCALE_COOKIE)?.value;
  const locale = SUPPORTED_LOCALES.includes(fromCookie as AppLocale)
    ? (fromCookie as AppLocale)
    : DEFAULT_LOCALE;

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default,
    timeZone: "Asia/Tashkent",
  };
});
