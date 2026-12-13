// Currency and date formatting shared across the app.
// Set NEXT_PUBLIC_CURRENCY=CHF (in .env.local) to show Swiss francs instead of euros.
const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY === "CHF" ? "CHF" : "EUR";
const LOCALE = CURRENCY === "CHF" ? "de-CH" : "de-DE";

export const currencySymbol = CURRENCY === "CHF" ? "CHF" : "€";

export function money(value: number | null | undefined): string {
  const n = Number(value ?? 0);
  return new Intl.NumberFormat(LOCALE, { style: "currency", currency: CURRENCY }).format(n);
}

// "2026-09-20" or "2026-09-20 14:30:00" -> "20.09.2026"
export function fmtDate(value: string | null | undefined): string {
  if (!value) return "";
  const m = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : String(value);
}
