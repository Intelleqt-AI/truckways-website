/**
 * Wholesale diesel, South Africa: the one place these figures live.
 * Source: FIASA (link below), read 25 December 2026. Rand per litre, from the published cents per litre.
 * 50 ppm is FIASA's "Diesel 0.005%", 500 ppm its "Diesel 0.05%".
 * Update on the first Wednesday of each month: this month's prices, the earlier months the surcharge
 * calculator offers, and validUntil (the day before the next change).
 */
export const DIESEL = {
  source: {
    name: 'FIASA: fuel prices, current and past (wholesale list prices)',
    url: 'https://fuelsindustry.org.za/consumer-information/fuel-prices-current-past/',
  },
  checked: '2026-12-25',
  effective: '2026-12-02',
  validUntil: '2027-01-05',
  nextChange: '2027-01-06',
  month: 'December 2026',
  current: { inland: { ppm50: 30.6588, ppm500: 30.3748 }, coast: { ppm50: 29.7868, ppm500: 29.5028 } },
  previous: { month: 'November 2026', inland: { ppm50: 31.6007, ppm500: 30.8567 }, coast: { ppm50: 30.7287, ppm500: 29.9847 } },
  /** Only what the surcharge calculator needs as a base month (50 ppm). */
  baseMonths: [
    { month: 'November 2026', inland: 31.6007, coast: 30.7287 },
    { month: 'October 2026', inland: 32.7989, coast: 31.9269 },
    { month: 'September 2026', inland: 29.5551, coast: 28.6831 },
    { month: 'August 2026', inland: 26.4061, coast: 25.5341 },
  ],
} as const;

export type Zone = 'inland' | 'coast';
