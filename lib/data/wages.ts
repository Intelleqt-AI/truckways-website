/**
 * Road freight night allowance: the one place these figures live.
 * Source: NBCRFLI reminder of increases effective 1 March 2026, read 25 December 2026.
 * South Africa: R 67,83 per absence + 3 meals at R 58,60. Outside South Africa: R 170,70 + 3 meals at R 105,45.
 * New rates are due 1 March 2027.
 */
export const WAGES = {
  source: {
    name: 'NBCRFLI: minimum wage increases and allowances from 1 March 2026',
    url: 'https://nbcrfli.org.za/files/uploads/1770121060486-Reminder_-_Minimum_Wage_Increases_Across-the-Board_Increases_and_Allowances__Effective_1_March_2026__Final.pdf',
  },
  checked: '2026-12-25',
  effective: '2026-03-01',
  validUntil: '2027-02-28',
  nightAllowance: { sa: 243.63, crossBorder: 487.05 },
} as const;
