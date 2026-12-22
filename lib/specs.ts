import type { Product } from '@/lib/supabase/types';

// Official figures per model, read on 22-12-2026 from the maker's own documents (Miraco Carrier / Midea):
// sales catalogues 2026 (XCOOL, XCOOL Inverter, Xtream Pro, EcoMaster), flyers 2025-2026 (Optimax Inverter,
// Optimax Pro 4/5 HP, Mission Inverter), the price list of 7-6-2026 (model codes, refrigerant) and, for
// Optimax Pro 1.5-3 HP, the catalogue copy stored in our own product database.
// A value that is not in one of those documents is left out, never estimated.

export type SeriesKey =
  | 'xcool'
  | 'xcool-inverter'
  | 'optimax-pro'
  | 'optimax-inverter'
  | 'classicool-pro'
  | 'classicool-inverter'
  | 'xtream-pro'
  | 'ecomaster'
  | 'mission-pro'
  | 'mission-inverter';

export interface AcSpec {
  model: string;
  gas: 'R-32' | 'R410A';
  /** Cooling, Btu/h and watts drawn. */
  btu?: number;
  watt?: number;
  /** Efficiency in Btu/Wh: SEER (EOS 3795/2023) or the older EER, which cannot be compared with it. */
  seer?: number;
  eer?: number;
  grade?: string;
  heatBtu?: number;
  heatWatt?: number;
  /** Indoor unit sound, lowest to highest fan speed, dB(A), ISO 3741. */
  sound?: [number, number];
  /** Width × height × depth in mm, and net weight in kg. */
  indoor?: [number, number, number];
  indoorKg?: number;
  outdoor?: [number, number, number];
  outdoorKg?: number;
  /** Highest outdoor temperature it keeps cooling at, °C. */
  maxTemp?: number;
  /** Longest pipe run and height difference, metres. */
  pipe?: [number, number];
  volts?: [number, number];
}

type Body = Omit<AcSpec, 'model' | 'gas' | 'btu' | 'watt' | 'seer' | 'eer' | 'grade' | 'heatBtu' | 'heatWatt'>;

// XCOOL and Xtream Pro share the same bodies; so do XCOOL Inverter and EcoMaster.
const FIXED: Record<string, Body> = {
  '1.5': { sound: [34, 49], indoor: [822, 289, 220], indoorKg: 8, outdoor: [766, 556, 290], outdoorKg: 29, maxTemp: 55, pipe: [10, 4], volts: [187, 253] },
  '2.25': { sound: [40, 52], indoor: [986, 308, 230], indoorKg: 11, outdoor: [766, 556, 290], outdoorKg: 35, maxTemp: 55, pipe: [20, 10], volts: [187, 253] },
  '3': { sound: [41, 55], indoor: [1059, 328, 250], indoorKg: 13, outdoor: [845, 700, 330], outdoorKg: 49, maxTemp: 55, pipe: [20, 10], volts: [187, 253] },
};
const INVERTER: Record<string, Body> = {
  '1.5': { sound: [34, 45], indoor: [822, 289, 220], indoorKg: 8, outdoor: [766, 556, 290], outdoorKg: 22, maxTemp: 55, pipe: [25, 10], volts: [80, 265] },
  '2.25': { sound: [37, 47], indoor: [986, 308, 230], indoorKg: 11, outdoor: [766, 556, 290], outdoorKg: 27, maxTemp: 55, pipe: [30, 20], volts: [130, 265] },
  '3': { sound: [41, 52], indoor: [1059, 328, 250], indoorKg: 13, outdoor: [845, 700, 330], outdoorKg: 40, maxTemp: 55, pipe: [50, 25], volts: [130, 265] },
};
const BIG_INVERTER: Record<string, Body> = {
  '4': { sound: [43.3, 53.6], indoor: [1250, 350, 280], indoorKg: 21, outdoor: [945, 810, 400], outdoorKg: 62, maxTemp: 52, pipe: [50, 25] },
  '5': { sound: [43.5, 53.7], indoor: [1250, 350, 280], indoorKg: 21, outdoor: [945, 810, 400], outdoorKg: 66, maxTemp: 52, pipe: [50, 25] },
};
const OPTIMAX: Record<string, Body> = {
  '1.5': { sound: [35, 45.8], indoor: [812, 300, 192], indoorKg: 9, outdoor: [770, 555, 290], outdoorKg: 32 },
  '2.25': { sound: [41.9, 47.7], indoor: [973, 319, 218], indoorKg: 12, outdoor: [770, 555, 290], outdoorKg: 36 },
  '3': { sound: [42.9, 52.4], indoor: [1082, 338, 225], indoorKg: 15, outdoor: [845, 700, 330], outdoorKg: 50 },
  '4': { sound: [47.8, 57.5], indoor: [1250, 350, 280], indoorKg: 19.5, outdoor: [946, 810, 410], outdoorKg: 66, maxTemp: 52, pipe: [25, 10] },
  '5': { sound: [51.4, 57.7], indoor: [1250, 350, 280], indoorKg: 21, outdoor: [946, 810, 410], outdoorKg: 70, maxTemp: 52, pipe: [25, 10] },
};

const cool = (btu: number, watt: number, seer: number, grade: string) => ({ btu, watt, seer, grade });
const old = (btu: number, watt: number) => ({ btu, watt, eer: 11 });
const heat = (heatBtu: number, heatWatt: number) => ({ heatBtu, heatWatt });

// Key: horsepower + C (cool only) or H (cool / heat).
const SPECS: Record<SeriesKey, Record<string, AcSpec>> = {
  xcool: {
    '1.5C': { model: '53KHEFT12N8-708F', gas: 'R-32', ...cool(12000, 1080, 9.5, 'S1'), ...FIXED['1.5'] },
    '2.25C': { model: '53KHEFT18N8-708F', gas: 'R-32', ...cool(18000, 1563, 10, 'S1'), ...FIXED['2.25'] },
    '3C': { model: '53KHEFT24N8-708F', gas: 'R-32', ...cool(24100, 2128, 9.8, 'S1'), ...FIXED['3'] },
    '1.5H': { model: '53QHEFT12N8-708F', gas: 'R-32', ...cool(12200, 1070, 10, 'S1'), ...heat(12250, 960), ...FIXED['1.5'] },
    '2.25H': { model: '53QHEFT18N8-708F', gas: 'R-32', ...cool(18000, 1594, 9.8, 'S1'), ...heat(18000, 1494), ...FIXED['2.25'] },
    '3H': { model: '53QHEFT24N8-708F', gas: 'R-32', ...cool(24000, 2110, 9.8, 'S1'), ...heat(24000, 1900), ...FIXED['3'] },
  },
  'xtream-pro': {
    '1.5C': { model: 'M1SEFT-12CRN8F-Q8', gas: 'R-32', ...cool(12000, 1080, 9.5, 'S1'), ...FIXED['1.5'] },
    '2.25C': { model: 'M1SEFT-18CRN8F-Q8', gas: 'R-32', ...cool(18000, 1563, 10, 'S1'), ...FIXED['2.25'] },
    '3C': { model: 'M1SEFT-24CRN8F-Q8', gas: 'R-32', ...cool(24100, 2128, 9.8, 'S1'), ...FIXED['3'] },
    '1.5H': { model: 'M1SEFT-12HRN8F-Q8', gas: 'R-32', ...cool(12200, 1070, 10, 'S1'), ...heat(12250, 960), ...FIXED['1.5'] },
    '2.25H': { model: 'M1SEFT-18HRN8F-Q8', gas: 'R-32', ...cool(18000, 1594, 9.8, 'S1'), ...heat(18000, 1494), ...FIXED['2.25'] },
    '3H': { model: 'M1SEFT-24HRN8F-Q8', gas: 'R-32', ...cool(24000, 2110, 9.8, 'S1'), ...heat(24000, 1900), ...FIXED['3'] },
  },
  'xcool-inverter': {
    '1.5C': { model: '53KHEFT12DN8-708F', gas: 'R-32', ...cool(12250, 1080, 13.9, 'S4'), ...INVERTER['1.5'] },
    '2.25C': { model: '53KHEFT18DN8-708F', gas: 'R-32', ...cool(18200, 1470, 16, 'S5'), ...INVERTER['2.25'] },
    '3C': { model: '53KHEFT24DN8-708F', gas: 'R-32', ...cool(25000, 2066, 15.5, 'S5'), ...INVERTER['3'] },
    '1.5H': { model: '53QHEFT12DN8-708F', gas: 'R-32', ...cool(12400, 1080, 14.2, 'S4'), ...heat(12650, 1121), ...INVERTER['1.5'] },
    '2.25H': { model: '53QHEFT18DN8-708F', gas: 'R-32', ...cool(18100, 1480, 15.5, 'S5'), ...heat(19000, 1630), ...INVERTER['2.25'] },
    '3H': { model: '53QHEFT24DN8-708F', gas: 'R-32', ...cool(25000, 2066, 15.5, 'S5'), ...heat(24000, 1803), ...INVERTER['3'] },
  },
  ecomaster: {
    '1.5C': { model: 'M1SEFT-12CRDN8F-Q8', gas: 'R-32', ...cool(12250, 1080, 13.9, 'S4'), ...INVERTER['1.5'] },
    '2.25C': { model: 'M1SEFT-18CRDN8F-Q8', gas: 'R-32', ...cool(18200, 1470, 16, 'S5'), ...INVERTER['2.25'] },
    '3C': { model: 'M1SEFT-24CRDN8F-Q8', gas: 'R-32', ...cool(25000, 2066, 15.5, 'S5'), ...INVERTER['3'] },
    '1.5H': { model: 'M1SEFT-12HRDN8F-Q8', gas: 'R-32', ...cool(12400, 1080, 14.2, 'S4'), ...heat(12650, 1121), ...INVERTER['1.5'] },
    '2.25H': { model: 'M1SEFT-18HRDN8F-Q8', gas: 'R-32', ...cool(18100, 1480, 15.5, 'S5'), ...heat(19000, 1630), ...INVERTER['2.25'] },
    '3H': { model: 'M1SEFT-24HRDN8F-Q8', gas: 'R-32', ...cool(25000, 2066, 15.5, 'S5'), ...heat(24000, 2530), ...INVERTER['3'] },
  },
  'optimax-pro': {
    '1.5C': { model: '53KHCT12N-708', gas: 'R410A', ...old(12100, 1100), ...OPTIMAX['1.5'] },
    '2.25C': { model: '53KHCT18N-708', gas: 'R410A', ...old(18100, 1645), ...OPTIMAX['2.25'] },
    '3C': { model: '53KHCT24N-708', gas: 'R410A', ...old(22900, 2082), ...OPTIMAX['3'] },
    '1.5H': { model: '53QHCT12N-708F', gas: 'R410A', ...old(12050, 1095), ...heat(12500, 1081), ...OPTIMAX['1.5'] },
    '2.25H': { model: '53QHCT18N-708F', gas: 'R410A', ...old(17800, 1612), ...heat(18000, 1543), ...OPTIMAX['2.25'] },
    '3H': { model: '53QHCT24N-708F', gas: 'R410A', ...old(22800, 2073), ...heat(23400, 1999), ...OPTIMAX['3'] },
    '4H': { model: '53QHET30N-708F', gas: 'R410A', ...cool(29300, 2501, 9.7, 'S1'), ...heat(29000, 2449), ...OPTIMAX['4'] },
    '5H': { model: '53QHET36N-708F', gas: 'R410A', ...cool(34500, 3115, 9.5, 'S1'), ...heat(33500, 2975), ...OPTIMAX['5'] },
  },
  'optimax-inverter': {
    '4H': { model: '53QHABT30DN-708F', gas: 'R410A', ...cool(30500, 2430, 15, 'S5'), ...heat(30900, 2969), ...BIG_INVERTER['4'] },
    '5H': { model: '53QHABT36DN-708F', gas: 'R410A', ...cool(36000, 3309, 15, 'S5'), ...heat(34600, 3380), ...BIG_INVERTER['5'] },
  },
  'mission-inverter': {
    '4H': { model: 'M1SABT-30HRDNF-Q8', gas: 'R410A', ...cool(30500, 2430, 15, 'S5'), ...heat(30900, 2969), ...BIG_INVERTER['4'] },
    '5H': { model: 'M1SABT-36HRDNF-Q8', gas: 'R410A', ...cool(36000, 3309, 15, 'S5'), ...heat(34600, 3380), ...BIG_INVERTER['5'] },
  },
  'mission-pro': {
    '1.5C': { model: 'M1SCT-12CRN-Q8', gas: 'R410A' },
    '2.25C': { model: 'M1SCT-18CRN-Q8', gas: 'R410A' },
    '3C': { model: 'M1SCT-24CRN-Q8', gas: 'R410A' },
    '1.5H': { model: 'M1SCT-12HRNF-Q8', gas: 'R410A' },
    '2.25H': { model: 'M1SCT-18HRNF-Q8', gas: 'R410A' },
    '3H': { model: 'M1SCT-24HRNF-Q8', gas: 'R410A' },
    '4H': { model: 'M1SABT-30HRNF-Q8', gas: 'R410A' },
    '5H': { model: 'M1SABT-36HRNF-Q8', gas: 'R410A' },
  },
  'classicool-pro': {
    '1.5H': { model: '53QDMA6T12N-728', gas: 'R410A' },
    '2.25H': { model: '53QDMA6T18N-728', gas: 'R410A' },
    '3H': { model: '53QDMA6T24N-728', gas: 'R410A' },
    '4H': { model: '53QDMA6T30N-728', gas: 'R410A' },
    '5H': { model: '53QDMA6T36N-728', gas: 'R410A' },
    '6H': { model: '53QDMA6T48N-528', gas: 'R410A' },
    '7.5H': { model: '53QDMA6T60N-528', gas: 'R410A' },
  },
  'classicool-inverter': {
    '2.25H': { model: '53QDMA6T18DN-728', gas: 'R410A' },
    '3H': { model: '53QDMA6T24DN-728', gas: 'R410A' },
    '5H': { model: '53QDMA6T36DN-728', gas: 'R410A' },
    '6H': { model: '53QDHTGT48DN-528', gas: 'R410A' },
    '7.5H': { model: '53QDHTGT60DN-528', gas: 'R410A' },
  },
};

const SERIES_RE: [RegExp, SeriesKey][] = [
  [/xcool inverter/i, 'xcool-inverter'],
  [/xcool/i, 'xcool'],
  [/optimax inverter/i, 'optimax-inverter'],
  [/optimax pro/i, 'optimax-pro'],
  [/classicool inverter/i, 'classicool-inverter'],
  [/classicool/i, 'classicool-pro'],
  [/xtream pro/i, 'xtream-pro'],
  [/ecomaster/i, 'ecomaster'],
  [/mission inverter/i, 'mission-inverter'],
  [/mission pro/i, 'mission-pro'],
];

type Named = Pick<Product, 'name_en' | 'power_hp' | 'hot'>;

export function seriesKey(p: Pick<Product, 'name_en'>): SeriesKey | null {
  return SERIES_RE.find(([re]) => re.test(p.name_en || ''))?.[1] ?? null;
}

export function specFor(p: Named): AcSpec | null {
  const key = seriesKey(p);
  return key ? SPECS[key][`${Number(p.power_hp)}${p.hot ? 'H' : 'C'}`] ?? null : null;
}

/** The fixed-speed model of the same brand, capacity and mode, to compare an inverter with. */
export function fixedTwin(p: Named): AcSpec | null {
  const twin: Partial<Record<SeriesKey, SeriesKey>> = { 'xcool-inverter': 'xcool', ecomaster: 'xtream-pro', 'optimax-inverter': 'optimax-pro' };
  const key = seriesKey(p);
  const other = key && twin[key];
  return other ? SPECS[other][`${Number(p.power_hp)}${p.hot ? 'H' : 'C'}`] ?? null : null;
}

const n = (x: number) => x.toLocaleString('en-US');
const cm = (d: [number, number, number]) => d.map((x) => Number((x / 10).toFixed(1))).join(' × ');

/** Rows for the spec table and for structured data. Only confirmed values appear. */
export function specRows(s: AcSpec, lang: 'ar' | 'en'): [string, string][] {
  const ar = lang === 'ar';
  const rows: ([string, string] | null | undefined | 0)[] = [
    s.btu && [ar ? 'قدرة التبريد' : 'Cooling capacity', ar ? `${n(s.btu)} وحدة حرارية في الساعة (BTU)` : `${n(s.btu)} BTU/h`],
    s.heatBtu && [ar ? 'قدرة التدفئة' : 'Heating capacity', ar ? `${n(s.heatBtu)} وحدة حرارية في الساعة (BTU)` : `${n(s.heatBtu)} BTU/h`],
    s.watt && [
      ar ? 'سحب الكهربا' : 'Power input',
      ar ? `${n(s.watt)} وات في التبريد${s.heatWatt ? `، و${n(s.heatWatt)} وات في التدفئة` : ''}` : `${n(s.watt)} W cooling${s.heatWatt ? `, ${n(s.heatWatt)} W heating` : ''}`,
    ],
    s.seer && [ar ? 'كفاءة الكهربا' : 'Energy efficiency', ar ? `SEER ${s.seer} (درجة ${s.grade})` : `SEER ${s.seer} (grade ${s.grade})`],
    s.eer && [ar ? 'كفاءة الكهربا' : 'Energy efficiency', ar ? `EER ${s.eer} (القياس القديم)` : `EER ${s.eer} (older rating)`],
    [ar ? 'الفريون' : 'Refrigerant', s.gas],
    s.maxTemp && [ar ? 'أقصى حر برّه' : 'Max outdoor temperature', ar ? `بيبرّد لحد ${s.maxTemp} درجة` : `Cools up to ${s.maxTemp}°C`],
    s.sound && [ar ? 'صوت الوحدة الداخلية' : 'Indoor unit sound', ar ? `من ${s.sound[0]} لـ ${s.sound[1]} ديسيبل حسب السرعة` : `${s.sound[0]}–${s.sound[1]} dB(A) by fan speed`],
    s.indoor && [ar ? 'مقاس الوحدة الداخلية' : 'Indoor unit size', ar ? `${cm(s.indoor)} سم (عرض × ارتفاع × عمق)، ${s.indoorKg} كجم` : `${cm(s.indoor)} cm (W × H × D), ${s.indoorKg} kg`],
    s.outdoor && [ar ? 'مقاس الوحدة الخارجية' : 'Outdoor unit size', ar ? `${cm(s.outdoor)} سم، ${s.outdoorKg} كجم` : `${cm(s.outdoor)} cm, ${s.outdoorKg} kg`],
    s.pipe && [ar ? 'أطول مسافة مواسير' : 'Max pipe run', ar ? `${s.pipe[0]} متر، وفرق ارتفاع ${s.pipe[1]} متر` : `${s.pipe[0]} m, height difference ${s.pipe[1]} m`],
    s.volts && [ar ? 'مدى الكهربا' : 'Voltage range', ar ? `من ${s.volts[0]} لـ ${s.volts[1]} فولت` : `${s.volts[0]}–${s.volts[1]} V`],
  ];
  return rows.filter(Boolean) as [string, string][];
}
