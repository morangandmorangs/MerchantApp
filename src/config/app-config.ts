/**
 * App-level config.
 */

export const appConfig = {
  /** Set EXPO_PUBLIC_API_URL. Use the machine's LAN IP on a physical device. */
  apiUrl: __DEV__
    ? (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000/api')
    : (process.env.EXPO_PUBLIC_PRODUCTION_API_URL ?? process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000/api'),
  currencySymbol: '₹',
  locale: 'en-IN',
  /** Stock at or below this count is flagged as low. */
  lowStockThreshold: 5,
} as const;

/** Money is stored as integer minor units (paise). Format only at the edge. */
export function formatMoney(minor: number) {
  return `${appConfig.currencySymbol}${(minor / 100).toLocaleString(appConfig.locale, {
    minimumFractionDigits: minor % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}
