/** The free tools, for the index, the Home row and links between tools. */
export const TOOL_LINKS = [
  { href: '/tools/load-profit-calculator', name: 'Load profit calculator', line: 'Is this load worth it? Profit or loss in rand, with diesel and tolls filled in.', job: 'Price a load' },
  { href: '/tools/truck-toll-calculator', name: 'Truck toll calculator', line: 'Toll cost by route for class 2, 3 and 4 trucks, plaza by plaza.', job: 'Price a load' },
  { href: '/tools/fuel-surcharge-calculator', name: 'Fuel surcharge calculator', line: 'What to add or take off when diesel moves, with a sample clause.', job: 'Price a load' },
  { href: '/tools/standing-time-calculator', name: 'Standing time calculator', line: 'What to charge when your truck waits, with a sample clause and invoice line.', job: 'Price a load' },
  { href: '/tools/transport-quote-template', name: 'Transport quote template', line: 'Fill in and download as PDF, Word or Excel.', job: 'Send paperwork' },
  { href: '/tools/transport-invoice-template', name: 'Transport invoice template', line: 'With or without VAT, as PDF, Word or Excel.', job: 'Send paperwork' },
  { href: '/blog/proof-of-delivery-invoice-on-delivery', name: 'Proof of delivery form', line: 'A printable form with times, seal and shortages.', job: 'Send paperwork' },
  { href: '/tools/truck-driver-cost-calculator', name: 'Driver cost calculator', line: 'Council minimum wages and night allowances, a month and a trip.', job: 'Know your costs' },
  { href: '/blog/sa-fleet-operators-real-cost-per-kilometre', name: 'Cost per km calculator', line: 'Your own cost per kilometre, at this month’s diesel price.', job: 'Know your costs' },
  { href: '/tools/diesel-price', name: 'Diesel price', line: 'This month’s wholesale price, inland and coast, 50 ppm and 500 ppm.', job: 'Know your costs' },
] as const;
