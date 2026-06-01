import { formatInTimeZone } from "date-fns-tz";

const TZ = "Asia/Tashkent";

const moneyFormatter = new Intl.NumberFormat("uz-UZ", {
  maximumFractionDigits: 0,
});

/**
 * Pulni UZS formatida ko'rsatadi. Backend numeric stringni qaytaradi.
 * Tiyin ko'rsatilmaydi (O'zbekistonda amalda ishlatilmaydi).
 */
export function formatMoney(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "") return "0 so'm";
  const n = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(n)) return "0 so'm";
  return `${moneyFormatter.format(Math.round(n))} so'm`;
}

/** Sana — tenant timezone (Asia/Tashkent). */
export function formatDate(
  value: string | number | Date | null | undefined,
  pattern = "dd.MM.yyyy",
): string {
  if (!value) return "—";
  try {
    return formatInTimeZone(new Date(value), TZ, pattern);
  } catch {
    return "—";
  }
}

export function formatDateTime(value: string | number | Date | null | undefined): string {
  return formatDate(value, "dd.MM.yyyy HH:mm");
}
