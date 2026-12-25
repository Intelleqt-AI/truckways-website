/**
 * South African toll tariffs for trucks: the one place these figures live.
 * Source: SANRAL's 2026 tariff poster (Government Gazettes 54087 and 54088), checked line by line on
 * 25 December 2026. Rand, VAT included, as published. Columns: class 2 (2 axles), class 3 (3 and 4 axles),
 * class 4 (5 or more axles). New tariffs are due 1 March 2027.
 */
export const TOLLS = {
  source: {
    name: 'SANRAL toll tariffs 2026 poster (Government Gazettes 54087 and 54088)',
    url: 'https://www.nra.co.za/uploads/17/SANRAL%20Toll%20Tariff%202026%20A3%20Poster%20v2.pdf',
  },
  checked: '2026-12-25',
  effective: '2026-03-01',
  validUntil: '2027-02-28',
} as const;

export type TollClass = 2 | 3 | 4;
export type Plaza = { road: string; name: string; ramp: boolean; class2: number; class3: number; class4: number };

export const PLAZAS: Plaza[] = [
  { road: 'N1', name: 'Huguenot', ramp: false, class2: 151, class3: 236, class4: 383 },
  { road: 'N1', name: 'Vaal', ramp: false, class2: 172, class3: 207, class4: 275 },
  { road: 'N1', name: 'Grasmere', ramp: false, class2: 82, class3: 96, class4: 126 },
  { road: 'N1', name: 'Grasmere Ramp (N)', ramp: true, class2: 41, class3: 48, class4: 63 },
  { road: 'N1', name: 'Grasmere Ramp (S)', ramp: true, class2: 41, class3: 48, class4: 63 },
  { road: 'N1', name: 'Verkeerdevlei', ramp: false, class2: 157, class3: 236, class4: 331 },
  { road: 'N1', name: 'Stormvoël', ramp: true, class2: 31, class3: 36, class4: 44 },
  { road: 'N1', name: 'Zambesi', ramp: true, class2: 38, class3: 44, class4: 53 },
  { road: 'N1', name: 'Pumulani', ramp: false, class2: 41, class3: 47, class4: 57 },
  { road: 'N1', name: 'Wallmansthal', ramp: true, class2: 19, class3: 22.5, class4: 26 },
  { road: 'N1', name: 'Murrayhill', ramp: true, class2: 38, class3: 45, class4: 52 },
  { road: 'N1', name: 'Hammanskraal', ramp: true, class2: 120, class3: 130, class4: 150 },
  { road: 'N1', name: 'Carousel', ramp: false, class2: 202, class3: 224, class4: 258 },
  { road: 'N1', name: 'Maubane', ramp: true, class2: 88, class3: 97, class4: 112 },
  { road: 'N1', name: 'Kranskop', ramp: false, class2: 157, class3: 210, class4: 257 },
  { road: 'N1', name: 'Kranskop Ramp', ramp: true, class2: 46, class3: 54, class4: 81 },
  { road: 'N1', name: 'Nyl', ramp: false, class2: 149, class3: 180, class4: 241 },
  { road: 'N1', name: 'Nyl Ramp', ramp: true, class2: 46, class3: 54, class4: 69 },
  { road: 'N1', name: 'Sebetiela', ramp: true, class2: 46, class3: 58, class4: 77 },
  { road: 'N1', name: 'Capricorn', ramp: false, class2: 175, class3: 205, class4: 256 },
  { road: 'N1', name: 'Baobab', ramp: false, class2: 168, class3: 231, class4: 278 },
  { road: 'N2', name: 'Tsitsikamma', ramp: false, class2: 183, class3: 438, class4: 619 },
  { road: 'N2', name: 'Izotsha', ramp: true, class2: 23, class3: 31, class4: 54 },
  { road: 'N2', name: 'Oribi', ramp: false, class2: 73, class3: 100, class4: 162 },
  { road: 'N2', name: 'Oribi Ramp (S)', ramp: true, class2: 34, class3: 46, class4: 73 },
  { road: 'N2', name: 'Oribi Ramp (N)', ramp: true, class2: 38, class3: 54, class4: 100 },
  { road: 'N2', name: 'Umtentweni', ramp: true, class2: 31, class3: 42, class4: 69 },
  { road: 'N2', name: 'King Shaka Airport', ramp: true, class2: 17, class3: 26, class4: 34 },
  { road: 'N2', name: 'Othongathi', ramp: false, class2: 32, class3: 42, class4: 62 },
  { road: 'N2', name: 'Othongathi Ramp', ramp: true, class2: 17, class3: 21, class4: 31 },
  { road: 'N2', name: 'Mvoti', ramp: false, class2: 52, class3: 70, class4: 104 },
  { road: 'N2', name: 'Mandini', ramp: true, class2: 19, class3: 23, class4: 31 },
  { road: 'N2', name: 'Dokodweni', ramp: true, class2: 53, class3: 62, class4: 84 },
  { road: 'N2', name: 'Mtunzini', ramp: false, class2: 122, class3: 146, class4: 217 },
  { road: 'N2', name: 'Mtunzini Ramp (S)', ramp: true, class2: 99, class3: 119, class4: 172 },
  { road: 'N2', name: 'Mtunzini Ramp (N)', ramp: true, class2: 23, class3: 27, class4: 45 },
  { road: 'N3', name: 'Mariannhill', ramp: false, class2: 30, class3: 37, class4: 57 },
  { road: 'N3', name: 'Mooi', ramp: false, class2: 171, class3: 240, class4: 324 },
  { road: 'N3', name: 'Mooi Ramp (S)', ramp: true, class2: 119, class3: 168, class4: 227 },
  { road: 'N3', name: 'Mooi Ramp (N)', ramp: true, class2: 51, class3: 72, class4: 97 },
  { road: 'N3', name: 'Treverton', ramp: true, class2: 51, class3: 72, class4: 97 },
  { road: 'N3', name: 'Bergville', ramp: true, class2: 35, class3: 65, class4: 100 },
  { road: 'N3', name: 'Tugela', ramp: false, class2: 165, class3: 260, class4: 359 },
  { road: 'N3', name: 'Tugela East', ramp: true, class2: 102, class3: 152, class4: 211 },
  { road: 'N3', name: 'Wilge', ramp: false, class2: 161, class3: 215, class4: 304 },
  { road: 'N3', name: 'De Hoek', ramp: false, class2: 105, class3: 160, class4: 230 },
  { road: 'N4', name: 'Pelindaba', ramp: false, class2: 15, class3: 21, class4: 27 },
  { road: 'N4', name: 'Quagga', ramp: false, class2: 11, class3: 16, class4: 21 },
  { road: 'N4', name: 'Swartruggens', ramp: false, class2: 258, class3: 313, class4: 368 },
  { road: 'N4', name: 'Kroondal', ramp: true, class2: 48, class3: 54, class4: 64 },
  { road: 'N4', name: 'Marikana', ramp: false, class2: 72, class3: 81, class4: 96 },
  { road: 'N4', name: 'Buffelspoort', ramp: true, class2: 48, class3: 54, class4: 64 },
  { road: 'N4', name: 'Brits', ramp: false, class2: 70, class3: 77, class4: 90 },
  { road: 'N4', name: 'K99', ramp: true, class2: 50, class3: 58, class4: 70 },
  { road: 'N4', name: 'Doornpoort', ramp: false, class2: 50, class3: 58, class4: 70 },
  { road: 'N4', name: 'Donkerhoek', ramp: true, class2: 24, class3: 34, class4: 66 },
  { road: 'N4', name: 'Cullinan', ramp: true, class2: 34, class3: 51, class4: 86 },
  { road: 'N4', name: 'Diamond Hill', ramp: false, class2: 70, class3: 133, class4: 220 },
  { road: 'N4', name: 'Valtaki East', ramp: true, class2: 55, class3: 81, class4: 183 },
  { road: 'N4', name: 'Ekandustria East', ramp: true, class2: 47, class3: 65, class4: 130 },
  { road: 'N4', name: 'Middelburg', ramp: false, class2: 182, class3: 277, class4: 365 },
  { road: 'N4', name: 'Machadodorp', ramp: false, class2: 350, class3: 510, class4: 729 },
  { road: 'N4', name: 'Nkomazi', ramp: false, class2: 193, class3: 281, class4: 405 },
  { road: 'N17', name: 'Gosforth', ramp: false, class2: 46, class3: 50, class4: 69 },
  { road: 'N17', name: 'Gosforth Ramp (W)', ramp: true, class2: 19, class3: 25, class4: 33 },
  { road: 'N17', name: 'Gosforth Ramp (E)', ramp: true, class2: 29, class3: 31, class4: 42 },
  { road: 'N17', name: 'Dalpark', ramp: false, class2: 32, class3: 42, class4: 58 },
  { road: 'N17', name: 'Denne', ramp: true, class2: 27, class3: 35, class4: 46 },
  { road: 'N17', name: 'Leandra', ramp: false, class2: 127, class3: 190, class4: 253 },
  { road: 'N17', name: 'Leandra Ramp', ramp: true, class2: 77, class3: 113, class4: 152 },
  { road: 'N17', name: 'Trichardt', ramp: false, class2: 63, class3: 96, class4: 127 },
  { road: 'N17', name: 'Ermelo', ramp: false, class2: 114, class3: 170, class4: 226 },
  { road: 'R30', name: 'Brandfort', ramp: false, class2: 125, class3: 188, class4: 265 },
];

/** Set routes: the mainline plazas a truck passes, both directions. km and hours only where we have a figure to offer. */
export const CORRIDORS = [
  { id: 'jhb-dbn', name: 'Johannesburg to Durban (N3)', road: 'N3', km: 570, hours: 8, plazas: ['De Hoek', 'Wilge', 'Tugela', 'Mooi', 'Mariannhill'] },
  { id: 'jhb-cpt', name: 'Johannesburg to Cape Town (N1)', road: 'N1', km: null, hours: null, plazas: ['Grasmere', 'Vaal', 'Verkeerdevlei', 'Huguenot'] },
  { id: 'pta-musina', name: 'Pretoria to Musina (N1)', road: 'N1', km: null, hours: null, plazas: ['Pumulani', 'Carousel', 'Kranskop', 'Nyl', 'Capricorn', 'Baobab'] },
  { id: 'pta-komatipoort', name: 'Pretoria to Komatipoort (N4)', road: 'N4', km: null, hours: null, plazas: ['Diamond Hill', 'Middelburg', 'Machadodorp', 'Nkomazi'] },
  { id: 'jhb-ermelo', name: 'Johannesburg to Ermelo (N17)', road: 'N17', km: null, hours: null, plazas: ['Gosforth', 'Dalpark', 'Leandra', 'Trichardt', 'Ermelo'] },
  { id: 'dbn-rcb', name: 'Durban to Richards Bay (N2)', road: 'N2', km: null, hours: null, plazas: ['Othongathi', 'Mvoti', 'Mtunzini'] },
] as const satisfies readonly { id: string; name: string; road: string; km: number | null; hours: number | null; plazas: readonly string[] }[];

/** What picking a route fills in: its own figures, or nothing. Never the last route's. */
export function routeDefaults(id: string) {
  const c = CORRIDORS.find((x) => x.id === id);
  return { km: c?.km ? String(c.km) : '', hours: c?.hours ? String(c.hours) : '' };
}
