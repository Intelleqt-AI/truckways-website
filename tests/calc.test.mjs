// Run: pnpm test  (Node 22.18 or newer reads the .ts files directly).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { standingTime, driverCost, tripCost, costPerKm, surcharge, tollExclVat, nightsAway, burnLoaded, cents } from '../lib/tools/calc.ts';
import { PLAZAS, CORRIDORS, routeDefaults } from '../lib/data/tolls.ts';
import { parseNumber, formatGrouped, check, readForm } from '../lib/tools/input.ts';
import { PROFIT_RULES, CPK_RULES, SURCHARGE_RULES, PAPER_RULES } from '../lib/tools/forms.ts';
import { readCharges } from '../lib/tools/input.ts';
import { chargePaper, podDoc, budgetSheet, totalsOf, QUOTE_TERMS } from '../lib/tools/paper.ts';
import { pdf, docx, xlsx } from '../lib/tools/files.ts';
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

test('typed rand and km: three digits after a comma or point are thousands', () => {
  const rand = (s) => parseNumber(s, true).value;
  for (const s of ['1250', '1,250', '1 250', '1.250', 'R 1 250', 'R1,250', '1\u00a0250']) assert.equal(rand(s), 1250, s);
  for (const s of ['30,000.50', '30 000,50', '30.000,50', 'R 30 000,50']) assert.equal(rand(s), 30000.5, s);
  assert.equal(rand('R 30 000'), 30000);
  assert.equal(rand('1,250,000'), 1250000);
  assert.equal(rand('1,25'), 1.25);
  assert.equal(rand('0,125'), 0.125);
  assert.equal(parseNumber('1,250', true).guessed, true);
  assert.equal(parseNumber('1 250', true).guessed, false);
  assert.equal(formatGrouped('30000'), '30 000');
  assert.equal(formatGrouped('1,250.5'), '1 250,50');
});

test('typed litres, percentages and tonnes stay decimal', () => {
  assert.equal(parseNumber('46,125').value, 46.125);
  assert.equal(parseNumber('32.799').value, 32.799);
});

test('unreadable text is never read as zero', () => {
  for (const s of ['abc', '12abc', '30 00', '1,2,5', 'R', '--5']) {
    assert.equal(parseNumber(s, true).value, null, s);
    assert.match(check(s, PROFIT_RULES.price).message, /can't read/, s);
  }
});

test('no answer while a needed field is missing, zero or below zero', () => {
  assert.equal(check('', PROFIT_RULES.burn).message, 'Enter your fuel use');
  for (const rule of [PROFIT_RULES.price, PROFIT_RULES.km, PROFIT_RULES.hours, PROFIT_RULES.burn, PROFIT_RULES.op, CPK_RULES.loaded, SURCHARGE_RULES.rate, SURCHARGE_RULES.own])
    for (const s of ['', '0', '-500']) assert.ok(check(s, rule).message, `${rule.name} ${s}`);
  // Zero is a real answer here.
  assert.equal(check('0', SURCHARGE_RULES.threshold).message, null);
  assert.equal(check('0', PROFIT_RULES.tolls).message, null);
  // Optional when empty, but not when zero or below.
  assert.equal(check('', PROFIT_RULES.diesel).message, null);
  assert.equal(check('', PROFIT_RULES.load).message, null);
  assert.ok(check('0', PROFIT_RULES.diesel).message);
  assert.ok(check('-5', PROFIT_RULES.diesel).message);
  assert.ok(check('101', SURCHARGE_RULES.share).message);
  assert.equal(readForm({ a: { raw: '1', rule: CPK_RULES.km }, b: { raw: '', rule: CPK_RULES.burn } }).problem, 'Enter your fuel use');
});

test('a route fills in its own distance and hours, or neither', () => {
  assert.deepEqual(routeDefaults('jhb-dbn'), { km: '570', hours: '8' });
  for (const id of ['jhb-cpt', 'pta-musina', 'other']) assert.deepEqual(routeDefaults(id), { km: '', hours: '' });
});

test('a month of running matches the budget worked line by line', () => {
  const r = costPerKm({ fixedPerMonth: 81600, kmPerMonth: 12000, litresPer100: 46, dieselPrice: 30.66, tyresPerKm: 2.4, maintenancePerKm: 1.8, loadedSharePct: 80 });
  assert.equal(r.perMonth, 301243.2);
});

test('standing time: fixed costs over working hours, after the free hours', () => {
  const r = standingTime({ fixedPerMonth: 81600, daysPerMonth: 22, hoursPerDay: 10, hoursWaited: 6, freeHours: 2, marginPct: 10 });
  assert.deepEqual([r.perHour, r.perDay, r.ratePerHour, r.charge], [370.91, 3709.09, 412.12, 1648.48]);
  assert.equal(standingTime({ fixedPerMonth: 81600, daysPerMonth: 22, hoursPerDay: 10, hoursWaited: 1, freeHours: 2, marginPct: 10 }).charge, 0);
});

test('driver cost: the circular wage, 52 weeks over 12 months, plus nights', () => {
  assert.equal(WAGES.weekly.find((w) => w.id === 'heavy').rand, 3383.37);
  const r = driverCost({ weekly: 3383.37, nightsSa: 8, nightsOutside: 0, allowanceSa: 243.63, allowanceOutside: 487.05, otherPerMonth: 0, tripsPerMonth: 8 });
  assert.deepEqual([r.wage, r.sa, r.month, r.perTrip], [14661.27, 1949.04, 16610.31, 2076.29]);
});

const sample = (vat) =>
  chargePaper({
    title: 'Tax invoice', meta: [['Invoice number', 'INV-1']], parties: [{ heading: 'From', lines: ['A & <B> Hauliers'] }, { heading: 'Bill to', lines: ['Customer’s (Pty) Ltd'] }],
    lines: [{ desc: 'Transport', qty: 1, price: 28000 }, { desc: 'Waiting', qty: 4, price: 412.12 }, { desc: 'Fuel surcharge', qty: 1, price: null }],
    vat, totalLabel: 'Amount due', notes: [{ heading: 'Pay to', text: 'Bank\nAccount' }],
  });

test('invoice sums, and empty lines drop off', () => {
  assert.deepEqual(totalsOf([{ desc: '', qty: 1, price: 28000 }, { desc: '', qty: 4, price: 412.12 }], 'standard'), { sub: 29648.48, tax: 4447.27, total: 34095.75 });
  assert.equal(sample('standard').doc.table.rows.length, 2);
  assert.equal(sample('none').doc.totals.length, 1);
  assert.equal(sample('zero').doc.totals[1][1], 'R\u00a00,00');
});

// The files are stored, not compressed, so their text can be read directly.
const text = (b) => Buffer.from(b).toString('latin1');

test('downloads are well formed and carry no author details', () => {
  const p = sample('standard');
  const out = { pdf: pdf(p.doc), docx: docx(p.doc), xlsx: xlsx(p.sheet.rows, p.sheet.widths) };
  assert.ok(text(out.pdf).startsWith('%PDF-1.4') && text(out.pdf).trimEnd().endsWith('%%EOF'));
  for (const [k, b] of Object.entries(out)) assert.doesNotMatch(text(b), /docProps|creator|lastModifiedBy|\/Author|\/Producer|CreationDate|<Company/i, k);
  assert.equal(text(out.docx).slice(0, 2), 'PK');
  assert.match(text(out.docx), /A &amp; &lt;B&gt; Hauliers/);
  assert.match(text(out.xlsx), /<f>IF\(COUNT\(D\d+:D\d+\)=0,&quot;&quot;,SUM\(D\d+:D\d+\)\)<\/f>/);
  assert.ok(pdf(podDoc({ number: '', reference: '', date: '', truck: '', driver: '', from: '', to: '' })).length > 1000);
});

test('budget sheet totals match the worked budget', () => {
  const s = budgetSheet({ finance: 38000, wage: 24000, insurance: 9500, admin: 8000, licences: 1500, tracking: 600, km: 12000, litres: 46, diesel: 30.66, tyres: 2.4, maintenance: 1.8 });
  const total = s.rows.find((r) => r[0]?.v === 'Total before tolls');
  assert.equal(total[1].v, 301243);
  assert.equal(total[2].v, 3614916);
});

test('a line break in a note stays a line break in the PDF', () => {
  assert.doesNotMatch(text(pdf(sample('standard').doc)), /Bank\?Account/);
});

const charges = (o) => readCharges({ transport: '', fuel: '', otherName: '', other: '', ...o }, PAPER_RULES.money, PAPER_RULES.qty, PAPER_RULES.days);

test('an amount that cannot be read, is negative or is half filled is named, never dropped', () => {
  assert.deepEqual(charges({ transport: '12 a' }).fix, ['the transport charge']);
  assert.deepEqual(charges({ transport: '-5', tolls: 'x' }).fix, ['the transport charge', 'the tolls']);
  assert.deepEqual(charges({ rate: '412,12' }).fix, ['the waiting hours']);
  assert.deepEqual(charges({ hours: '4' }).fix, ['the waiting rate']);
  assert.deepEqual(charges({ hours: 'four', rate: '400' }).fix, ['the waiting hours']);
  assert.deepEqual(charges({ otherName: 'Escort' }).fix, ['the amount for "Escort"']);
  assert.deepEqual(charges({ days: 'abc' }).fix, ['the days the quote is valid']);
  assert.deepEqual(charges({}).fix, []);
  assert.equal(charges({ hours: '4,5', rate: '400' }).hours, 5);
});

test('one standing time rule: part hours round up, and the quote terms say the same', () => {
  const r = standingTime({ fixedPerMonth: 81600, daysPerMonth: 22, hoursPerDay: 10, hoursWaited: 6.5, freeHours: 2, marginPct: 10 });
  assert.equal(r.chargeable, 5);
  assert.match(QUOTE_TERMS, /loading and offloading together.*part of an hour/);
  assert.doesNotMatch(QUOTE_TERMS, /attorney|sample/i);
});

test('South African names print in the PDF', () => {
  const p = sample('standard');
  p.doc.parties[0].lines = ['Tšhwane Ntšhêba é ô ë Ž', 'Ḓivhuwo Muṅwe'];
  const out = text(pdf(p.doc));
  assert.ok(out.includes('T\x9ahwane Nt\x9ah\xeaba \xe9 \xf4 \xeb \x8e'));
  assert.match(out, /ActualText <feff1e12/);
  assert.doesNotMatch(out, /\(\?|\?hwane/);
});
