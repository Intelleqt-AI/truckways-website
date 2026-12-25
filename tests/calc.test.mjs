// Run: pnpm test  (Node 22.18 or newer reads the .ts files directly).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tripCost, costPerKm, surcharge, tollExclVat, nightsAway, burnLoaded, cents } from '../lib/tools/calc.ts';
import { PLAZAS, CORRIDORS } from '../lib/data/tolls.ts';
import { DIESEL } from '../lib/data/diesel.ts';
import { WAGES } from '../lib/data/wages.ts';

// Worked examples from the product's quoting rules: same inputs, same answer to the cent.
const base = { hours: 200 / 60, loadT: 20, capacityT: 34, ratedBurn: 42, dieselPrice: 32.7989, operatingPerKm: 16, tollsOneWay: 412.17, allowancePerNight: 450 };

test('short one-way trip: no empty return', () => {
  const t = tripCost({ ...base, distanceKm: 250, price: 12500 });
  assert.equal(t.emptyReturn, false);
  assert.equal(t.fuel, cents((250 * burnLoaded(42, 20, 34)) / 100 * 32.7989));
  assert.equal(t.operating, 4000);
  assert.equal(t.tolls, 412.17);
  assert.equal(t.driver, 0);
  assert.equal(t.floor, cents(t.fuel + 4000 + 412.17));
  assert.equal(t.margin, cents(12500 - t.floor));
});

test('one way of 300 km or more counts the empty trip home unless there is a return load', () => {
  const t = tripCost({ ...base, distanceKm: 570, hours: 8 });
  assert.equal(t.emptyReturn, true);
  assert.equal(t.fuelReturn, cents((570 * 42 * 0.7) / 100 * 32.7989));
  assert.equal(t.tollsReturn, 412.17);
  assert.equal(t.operatingReturn, 9120);
  assert.equal(t.nights, 1); // 8 h out is no night; 16 h there and back is one
  assert.equal(t.driverReturn, 450);
  assert.equal(tripCost({ ...base, distanceKm: 570, hours: 8, emptyReturn: false }).fuelReturn, 0);
});

test('round trip is loaded both ways', () => {
  const t = tripCost({ ...base, distanceKm: 570, hours: 8, roundTrip: true });
  assert.equal(t.operating, 18240);
  assert.equal(t.tolls, 824.34);
  assert.equal(t.fuelReturn, 0);
  assert.equal(t.nights, 1);
});

test('figures match the product to the cent', () => {
  const trip = { ...base, distanceKm: 568.4, hours: 440 / 60, loadT: 28, tollsOneWay: 1043.48, tollsBack: 812.61 };
  const short = tripCost({ ...base, distanceKm: 250, price: 12500 });
  assert.deepEqual([short.fuel, short.floor, short.targetPrice, short.margin], [3018.46, 7430.63, 8256.26, 5069.37]);
  const long = tripCost({ ...trip, price: 31500 });
  assert.deepEqual([long.fuel, long.operating, long.fuelReturn, long.tollsReturn, long.driverReturn], [7415.49, 9094.4, 5481.01, 812.61, 450]);
  assert.deepEqual([long.floor, long.targetPrice, long.margin], [33391.39, 37101.54, -1891.39]);
});

test('nights away: one for every 9 driving hours after the first', () => {
  assert.deepEqual([3, 9, 9.1, 18, 19].map(nightsAway), [0, 0, 1, 1, 2]);
});

test('price for a target margin', () => {
  const t = tripCost({ ...base, distanceKm: 250 });
  assert.equal(t.targetPrice, cents(t.floor / 0.9));
});

test('tolls: 36 mainline and 37 ramp plazas, and the published route totals', () => {
  assert.equal(PLAZAS.filter((p) => !p.ramp).length, 36);
  assert.equal(PLAZAS.filter((p) => p.ramp).length, 37);
  const totals = (id) => {
    const c = CORRIDORS.find((x) => x.id === id);
    const rows = c.plazas.map((n) => PLAZAS.find((p) => p.name === n && !p.ramp && p.road === c.road));
    return [2, 3, 4].map((k) => rows.reduce((s, p) => s + p[`class${k}`], 0));
  };
  assert.deepEqual(totals('jhb-dbn'), [632, 912, 1274]);
  assert.deepEqual(totals('jhb-cpt'), [562, 775, 1115]);
  assert.deepEqual(totals('pta-musina'), [892, 1097, 1347]);
  assert.deepEqual(totals('pta-komatipoort'), [795, 1201, 1719]);
  CORRIDORS.forEach((c) => totals(c.id));
  assert.equal(tollExclVat(230), 200);
  assert.equal(tollExclVat(57), 49.57);
});

test('cost per km: the figure in the guide', () => {
  const r = costPerKm({ fixedPerMonth: 81600, kmPerMonth: 12000, litresPer100: 46, dieselPrice: DIESEL.current.inland.ppm50, tyresPerKm: 2.4, maintenancePerKm: 1.8, loadedSharePct: 80 });
  assert.equal(r.diesel, 14.1);
  assert.equal(r.total, 25.1);
});

test('fuel surcharge: rises and falls, with an optional limit', () => {
  const up = surcharge({ basePrice: 26.41, newPrice: 30.66, fuelSharePct: 40, rate: 30000, thresholdPct: 0 });
  assert.equal(up.pct.toFixed(1), '6.4');
  assert.equal(up.amount, 1931.09);
  const down = surcharge({ basePrice: 31.6, newPrice: 30.66, fuelSharePct: 40, rate: 30000, thresholdPct: 0 });
  assert.ok(down.amount < 0);
  assert.equal(surcharge({ basePrice: 31.6, newPrice: 30.66, fuelSharePct: 40, rate: 30000, thresholdPct: 5 }).amount, 0);
});

test('data files carry dates that make sense', () => {
  assert.ok(DIESEL.effective < DIESEL.validUntil);
  assert.equal(WAGES.nightAllowance.sa, cents(67.83 + 3 * 58.6));
  assert.equal(WAGES.nightAllowance.crossBorder, cents(170.7 + 3 * 105.45));
});
