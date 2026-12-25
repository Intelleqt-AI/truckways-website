/** The free tools, for the index, the Home row and links between tools. */
export const TOOL_LINKS = [
  { href: '/tools/load-profit-calculator', name: 'Load profit calculator', line: 'Is this load worth it? Profit or loss in rand, with diesel and tolls filled in.', job: 'Price a load' },
  { href: '/tools/truck-toll-calculator', name: 'Truck toll calculator', line: 'Toll cost by route for class 2, 3 and 4 trucks, plaza by plaza.', job: 'Price a load' },
  { href: '/tools/fuel-surcharge-calculator', name: 'Fuel surcharge calculator', line: 'What to add or take off when diesel moves, with a sample clause.', job: 'Price a load' },
  { href: '/blog/sa-fleet-operators-real-cost-per-kilometre', name: 'Cost per km calculator', line: 'Your own cost per kilometre, at this month’s diesel price.', job: 'Know your costs' },
  { href: '/tools/diesel-price', name: 'Diesel price', line: 'This month’s wholesale price, inland and coast, 50 ppm and 500 ppm.', job: 'Know your costs' },
] as const;
