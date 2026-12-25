/** What each calculator asks for. */
import type { Rule } from './input';

export const PROFIT_RULES = {
  price: { name: 'the price offered', grouped: 'R' },
  km: { name: 'the distance', grouped: 'km' },
  hours: { name: 'the driving time' },
  burn: { name: 'your fuel use' },
  op: { name: 'your running cost' },
  capacity: { name: 'the truck payload' },
  load: { name: 'the load', optional: true },
  diesel: { name: 'your diesel price', optional: true },
  allow: { name: 'the night allowance', grouped: 'R', zero: true },
  tolls: { name: 'the tolls', grouped: 'R', zero: true },
} satisfies Record<string, Rule>;

export const CPK_RULES = {
  km: { name: 'your kilometres a month', grouped: 'km' },
  burn: { name: 'your fuel use' },
  fixed: { name: 'your fixed costs', grouped: 'R' },
  tyres: { name: 'your tyre cost', zero: true },
  maint: { name: 'your maintenance cost', zero: true },
  loaded: { name: 'the share of kilometres loaded', max: 100 },
} satisfies Record<string, Rule>;

export const SURCHARGE_RULES = {
  own: { name: 'the base diesel price' },
  share: { name: 'the fuel share', max: 100 },
  rate: { name: 'the agreed rate', grouped: 'R' },
  threshold: { name: 'the limit', zero: true, max: 100 },
} satisfies Record<string, Rule>;
