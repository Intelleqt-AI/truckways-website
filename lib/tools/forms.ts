/** What each calculator asks for. */
import type { Rule } from './input';

export const PROFIT_RULES = {
  price: { name: 'the price offered', grouped: 'R' },
  km: { name: 'the distance', grouped: 'km' },
  hours: { name: 'the driving time', max: 200 },
  burn: { name: 'your fuel use', max: 150 },
  op: { name: 'your running cost' },
  capacity: { name: 'the truck payload' },
  load: { name: 'the load', optional: true },
  diesel: { name: 'your diesel price', optional: true },
  allow: { name: 'the night allowance', grouped: 'R', zero: true },
  tolls: { name: 'the tolls', grouped: 'R', zero: true },
} satisfies Record<string, Rule>;

export const CPK_RULES = {
  km: { name: 'your kilometres a month', grouped: 'km' },
  burn: { name: 'your fuel use', max: 150 },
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

export const STANDING_RULES = {
  fixed: { name: 'your fixed costs', grouped: 'R' },
  days: { name: 'your working days a month', max: 31 },
  hours: { name: 'your working hours a day', max: 24 },
  waited: { name: 'the hours waited', zero: true, max: 744 },
  free: { name: 'the free hours', zero: true, max: 744 },
  margin: { name: 'the margin', zero: true, max: 90 },
} satisfies Record<string, Rule>;

export const DRIVER_RULES = {
  weekly: { name: 'the weekly wage', grouped: 'R', optional: true },
  nightsSa: { name: 'the nights away in South Africa', zero: true, max: 31 },
  nightsOut: { name: 'the nights outside South Africa', zero: true, max: 31 },
  other: { name: 'your other driver costs', grouped: 'R', zero: true, optional: true },
  trips: { name: 'the trips a month', max: 200, optional: true },
} satisfies Record<string, Rule>;

/** Amounts on the quote and invoice templates: any may be left empty. */
export const PAPER_RULES = {
  money: { name: 'the amount', grouped: 'R', zero: true, optional: true },
  qty: { name: 'the quantity', zero: true, max: 744, optional: true },
  days: { name: 'the number of days', max: 365, optional: true },
} satisfies Record<string, Rule>;
