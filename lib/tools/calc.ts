/**
 * The sums behind the free tools. Pure functions, no imports, so the tests run them directly.
 * Trip costing follows the same rules as quoting in the TruckWys product: fuel burn by load, an empty
 * return on one-way trips of 300 km or more, one night away per 9 driving hours after the first, tolls
 * excluding VAT, and each money line rounded to the cent.
 */
export const cents = (x: number) => Math.floor(x * 100 + 0.5) / 100;

/** Toll tariffs include VAT. The part a VAT vendor carries, rounded per plaza. */
export const tollExclVat = (incl: number) => Math.round((incl / 1.15) * 100 + 1e-9) / 100;

export const nightsAway = (hours: number) => Math.max(Math.ceil(hours / 9) - 1, 0);

/** Litres per 100 km at this load, from the truck's fully loaded figure. */
export function burnLoaded(rated: number, loadT: number, capacityT: number) {
  const ratio = capacityT > 0 ? Math.min(loadT / capacityT, 1) : 1;
  return rated * (0.7 + 0.3 * ratio);
}
export const burnEmpty = (rated: number) => rated * 0.7;

export type TripInput = {
  distanceKm: number;
  /** One-way driving hours. */
  hours: number;
  loadT: number;
  capacityT: number;
  ratedBurn: number;
  dieselPrice: number;
  operatingPerKm: number;
  /** One-way tolls excl. VAT. */
  tollsOneWay: number;
  /** Tolls on the empty way home, if they differ from the way out. */
  tollsBack?: number | null;
  allowancePerNight: number;
  roundTrip?: boolean;
  /** null or undefined: empty return is counted on one-way trips of 300 km or more. */
  emptyReturn?: boolean | null;
  targetMarginPct?: number;
  /** Price offered, excl. VAT. */
  price?: number | null;
};

export function tripCost(i: TripInput) {
  const roundTrip = Boolean(i.roundTrip);
  const emptyReturn = !roundTrip && (i.emptyReturn ?? i.distanceKm >= 300);
  const legs = roundTrip ? 2 : 1;
  const kmLoaded = i.distanceKm * legs;
  const kmEmpty = emptyReturn ? i.distanceKm : 0;
  const litres = (kmLoaded * burnLoaded(i.ratedBurn, i.loadT, i.capacityT)) / 100;
  const litresEmpty = (kmEmpty * burnEmpty(i.ratedBurn)) / 100;
  const nightsOne = nightsAway(i.hours);
  const nightsTwo = nightsAway(i.hours * 2);
  const nights = roundTrip ? nightsTwo : nightsOne;
  const returnNights = emptyReturn ? nightsTwo - nightsOne : 0;

  const fuel = cents(litres * i.dieselPrice);
  const operating = cents(kmLoaded * i.operatingPerKm);
  const back = i.tollsBack ?? i.tollsOneWay;
  const tolls = cents(i.tollsOneWay * legs);
  const driver = cents(nights * i.allowancePerNight);
  const fuelReturn = emptyReturn ? cents(litresEmpty * i.dieselPrice) : 0;
  const operatingReturn = emptyReturn ? cents(kmEmpty * i.operatingPerKm) : 0;
  const tollsReturn = emptyReturn ? cents(back) : 0;
  const driverReturn = emptyReturn ? cents(returnNights * i.allowancePerNight) : 0;

  const floor = cents(fuel + operating + tolls + driver + fuelReturn + operatingReturn + tollsReturn + driverReturn);
  const target = i.targetMarginPct ?? 10;
  const targetPrice = cents(floor / (1 - target / 100));
  const price = i.price ?? null;
  const margin = price === null ? null : cents(price - floor);
  const marginPct = price === null || price <= 0 ? null : ((price - floor) / price) * 100;

  return {
    emptyReturn, litres: litres + litresEmpty, nights: nights + returnNights,
    fuel, operating, tolls, driver, fuelReturn, operatingReturn, tollsReturn, driverReturn,
    floor, targetPrice, margin, marginPct,
  };
}

export type CpkInput = { fixedPerMonth: number; kmPerMonth: number; litresPer100: number; dieselPrice: number; tyresPerKm: number; maintenancePerKm: number; loadedSharePct: number };

export function costPerKm(i: CpkInput) {
  const diesel = (i.litresPer100 / 100) * i.dieselPrice;
  const fixed = i.kmPerMonth > 0 ? i.fixedPerMonth / i.kmPerMonth : 0;
  const total = cents(cents(diesel) + i.tyresPerKm + i.maintenancePerKm + cents(fixed));
  const perLoadedKm = i.loadedSharePct > 0 ? cents(total / (i.loadedSharePct / 100)) : 0;
  return { diesel: cents(diesel), fixed: cents(fixed), tyres: i.tyresPerKm, maintenance: i.maintenancePerKm, total, perLoadedKm,
    // From the unrounded diesel figure, so a month matches the budget worked line by line.
    perMonth: cents((diesel + i.tyresPerKm + i.maintenancePerKm) * i.kmPerMonth + (i.kmPerMonth > 0 ? i.fixedPerMonth : 0)) };
}

export type SurchargeInput = { basePrice: number; newPrice: number; fuelSharePct: number; rate: number; thresholdPct: number };

/** Change in the official price, applied to the fuel part of the rate. Falls count too. */
export function surcharge(i: SurchargeInput) {
  const movePct = i.basePrice > 0 ? ((i.newPrice - i.basePrice) / i.basePrice) * 100 : 0;
  const applies = Math.abs(movePct) > i.thresholdPct;
  const pct = applies ? (movePct * i.fuelSharePct) / 100 : 0;
  const amount = Math.sign(pct) * cents((i.rate * Math.abs(pct)) / 100);
  return { movePct, applies, pct, amount, newRate: cents(i.rate + amount) };
}

export type StandingInput = { fixedPerMonth: number; daysPerMonth: number; hoursPerDay: number; hoursWaited: number; freeHours: number; marginPct: number };

/** What a waiting truck costs: the month's fixed costs spread over its working hours. */
export function standingTime(i: StandingInput) {
  const perDay = cents(i.fixedPerMonth / i.daysPerMonth);
  const perHour = cents(i.fixedPerMonth / i.daysPerMonth / i.hoursPerDay);
  const ratePerHour = cents(perHour / (1 - i.marginPct / 100));
  // Free hours cover loading and offloading together; a part hour after them counts as a full one.
  const chargeable = Math.max(Math.ceil(i.hoursWaited - i.freeHours - 1e-9), 0);
  return { perDay, perHour, ratePerHour, chargeable, cost: cents(chargeable * perHour), charge: cents(chargeable * ratePerHour) };
}

export type DriverInput = { weekly: number; nightsSa: number; nightsOutside: number; allowanceSa: number; allowanceOutside: number; otherPerMonth: number; tripsPerMonth: number };

export function driverCost(i: DriverInput) {
  // 52 weeks over 12 months.
  const wage = cents((i.weekly * 52) / 12);
  const sa = cents(i.nightsSa * i.allowanceSa);
  const outside = cents(i.nightsOutside * i.allowanceOutside);
  const month = cents(wage + sa + outside + i.otherPerMonth);
  return { wage, sa, outside, month, perTrip: i.tripsPerMonth > 0 ? cents(month / i.tripsPerMonth) : null };
}
