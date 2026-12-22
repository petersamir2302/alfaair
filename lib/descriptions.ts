import type { Product } from '@/lib/supabase/types';
import { fixedTwin, seriesKey, specFor, type AcSpec, type SeriesKey } from '@/lib/specs';

// Reviewed product descriptions (22-12-2026), written once per series from the maker's catalogues instead of
// 56 hand-pasted texts that contradicted each other. Percentages are the maker's claims and say so.

type Lang = 'ar' | 'en';
type Pair = [ar: string, en: string];

export interface ProductText {
  paragraphs: string[];
  features: string[];
}

const F = {
  t55: ['بيبرّد في حر لحد 55 درجة برّه (كمبروسر تروبيكال T3)', 'Keeps cooling at up to 55°C outdoors (T3 tropical compressor)'],
  t52: ['بيبرّد في حر لحد 52 درجة برّه (كمبروسر تروبيكال T3)', 'Keeps cooling at up to 52°C outdoors (T3 tropical compressor)'],
  tropical: ['كمبروسر تروبيكال معمول للأجواء الحارة', 'Tropical compressor made for hot climates'],
  r32: ['فريون R-32، أقل ضرر على البيئة من R410A', 'R-32 refrigerant, with a lower climate impact than R410A'],
  carrierApp: ['تحكم من الموبايل بتطبيق Carrier Air عن طريق الواي فاي', 'Phone control over Wi-Fi with the Carrier Air app'],
  mideaApp: ['تحكم من الموبايل بتطبيق Midea SmartHome عن طريق الواي فاي', 'Phone control over Wi-Fi with the Midea SmartHome app'],
  wifiOption: ['الواي فاي اختياري في الموديل ده. لو محتاجه اسألنا قبل ما تطلب', 'Wi-Fi is optional on this model; ask us before ordering if you need it'],
  ionizer3: ['أيونايزر لتنقية الهوا، مع فلتر تراب بيتغسل وفلتر كربون للروايح', 'Ionizer, washable dust filter and carbon filter for odours'],
  ionizer: ['أيونايزر لتنقية الهوا', 'Ionizer to purify the air'],
  ionizerCarbon: ['أيونايزر لتنقية الهوا، مع فلتر كربون للروايح', 'Ionizer to purify the air, with a carbon filter for odours'],
  ionizerOdour: ['أيونايزر لتنقية الهوا، مع فلتر تراب بيتغسل وفلتر للروايح', 'Ionizer, washable dust filter and odour filter'],
  clean: ['تنظيف ذاتي للوحدة الداخلية', 'Self-cleaning indoor unit'],
  cleanBoth: ['تنظيف ذاتي للوحدتين، الداخلية والخارجية', 'Self-cleaning indoor and outdoor units'],
  cleanAny: ['وظيفة التنظيف الذاتي', 'Self-clean function'],
  gold: ['زعانف دهبي بتقاوم الصدأ', 'Golden fins that resist corrosion'],
  air3d: ['توزيع أوتوماتيك للهوا فوق وتحت ويمين وشمال', 'Automatic 3D airflow: up, down, left and right'],
  turbo: ['تيربو للتبريد السريع', 'Turbo mode for fast cooling'],
  follow: ['خاصية Follow Me: بيظبط الحرارة على مكان الريموت اللي جنبك', 'Follow Me: reads the temperature at the remote next to you'],
  sleep: ['وضع نوم بيعدّل الحرارة لوحده بالليل', 'Sleep mode that adjusts the temperature through the night'],
  leak: ['بيكتشف تسريب الفريون', 'Refrigerant leak detection'],
  diag: ['تشخيص ذاتي للأعطال', 'Self-diagnosis of faults'],
  longPipe: ['بيتحمّل مواسير طويلة بين الوحدتين', 'Allows long pipe runs between the two units'],
  service: ['سهل في الصيانة', 'Easy to service'],
  ai: ['وضع AI ECOMASTER بيتعلّم استعمالك ويظبط التشغيل لوحده. ميديا بتقول إنه بيوفّر لحد 30% كهربا زيادة', 'AI ECOMASTER learns how you use the unit and tunes it. Midea claims up to 30% extra energy saving'],
  half: ['المصنع بيقول إن الإنفرتر ده بيوفّر في المتوسط 50% من كهربا التكييف العادي', 'The maker claims an average 50% saving compared with a conventional unit'],
  ducted: ['الوحدة الداخلية بتتركب فوق السقف المعلّق، ومش بيبان غير فتحات الهوا', 'The indoor unit sits above the false ceiling; only the air grilles show'],
  rooms: ['ممكن يكيّف أكتر من أوضة بوحدة واحدة، حسب تصميم مجاري الهوا', 'One unit can serve several rooms, depending on the duct design'],
  heatCool: ['تبريد في الصيف وتدفئة في الشتا', 'Cooling in summer and heating in winter'],
} satisfies Record<string, Pair>;

const WIFI_CARRIER = [F.t55, F.r32, F.carrierApp, F.ionizer3, F.clean, F.air3d, F.turbo, F.follow, F.sleep, F.gold, F.leak, F.diag];
const WIFI_MIDEA = [F.t55, F.r32, F.mideaApp, F.ionizer3, F.clean, F.air3d, F.turbo, F.follow, F.sleep, F.gold, F.leak, F.diag];

const FEATURES: Record<SeriesKey, Pair[]> = {
  xcool: WIFI_CARRIER as Pair[],
  'xcool-inverter': WIFI_CARRIER as Pair[],
  'xtream-pro': WIFI_MIDEA as Pair[],
  ecomaster: [F.ai, ...WIFI_MIDEA] as Pair[],
  'optimax-pro': [F.tropical, F.cleanAny, F.follow, F.leak, F.diag, F.gold, F.service, F.wifiOption] as Pair[],
  'optimax-inverter': [F.t52, F.half, F.carrierApp, F.ionizerOdour, F.cleanBoth, F.air3d, F.turbo, F.follow, F.gold, F.longPipe, F.diag] as Pair[],
  'mission-pro': [F.tropical, F.ionizer, F.air3d, F.gold, F.longPipe, F.diag, F.service, F.wifiOption] as Pair[],
  'mission-inverter': [F.t52, F.half, F.mideaApp, F.ionizer, F.air3d, F.gold, F.longPipe, F.diag] as Pair[],
  'classicool-pro': [F.ducted, F.rooms, F.heatCool] as Pair[],
  'classicool-inverter': [F.ducted, F.rooms, F.heatCool] as Pair[],
};
const OPTIMAX_BIG = [F.t52, F.ionizerCarbon, F.air3d, F.follow, F.gold, F.diag, F.wifiOption] as Pair[];

/** Switches the product card shows, by what the catalogue lists as standard on the series. */
export function seriesFlags(p: Pick<Product, 'name_en' | 'power_hp'>): Pick<Product, 'smart' | 'plasma' | 'ai'> | null {
  const key = seriesKey(p);
  if (!key) return null;
  const wifi: SeriesKey[] = ['xcool', 'xcool-inverter', 'xtream-pro', 'ecomaster', 'optimax-inverter', 'mission-inverter'];
  const smart = wifi.includes(key);
  return { smart, plasma: smart || key === 'mission-pro' || (key === 'optimax-pro' && Number(p.power_hp) >= 4), ai: key === 'ecomaster' };
}

const PLACE: Record<string, Pair> = {
  '1.5': ['أوضة نوم أو أوضة أطفال أو مكتب صغير', 'a bedroom, a child’s room or a small office'],
  '2.25': ['أوضة ماستر كبيرة أو ريسبشن صغير', 'a large master bedroom or a small reception'],
  '3': ['ريسبشن أو صالة', 'a reception or living room'],
  '4': ['ريسبشن كبير أو محل أو مكتب مفتوح', 'a large reception, a shop or an open office'],
  '5': ['صالة كبيرة أو محل أو قاعة اجتماعات', 'a large hall, a shop or a meeting room'],
};

const n = (x: number) => x.toLocaleString('en-US');

interface Ctx { ar: boolean; hp: string; mode: string; place: string; s: AcSpec; twin: AcSpec | null }

const inverterProof = ({ ar, s, twin }: Ctx, other: Pair) =>
  s.seer && twin?.seer
    ? ar
      ? `كفاءته SEER ${s.seer} (درجة ${s.grade})، و${other[0]} بنفس القدرة ${twin.seer} (درجة ${twin.grade}). كل ما الرقم زاد، الاستهلاك قل. والفرق ده بيبان في الفاتورة لو التكييف بيشتغل أكتر من 6 ساعات في اليوم.`
      : `Its SEER is ${s.seer} (grade ${s.grade}), against ${twin.seer} (grade ${twin.grade}) for ${other[1]} of the same capacity. Higher is better, and the gap shows on your bill if the unit runs more than about 6 hours a day.`
    : '';

const HOW_INVERTER: Pair = [
  'الكمبروسر بيهدّي سرعته لما الأوضة تبرد بدل ما يفصل ويقوم، فالحرارة بتفضل ثابتة والاستهلاك بيقل.',
  'The compressor slows down once the room is cool instead of switching off and on, so the temperature stays steady and it uses less power.',
];

const INTRO: Record<SeriesKey, (c: Ctx) => string[]> = {
  xcool: (c) => [
    c.ar
      ? `تكييف كاريير إكس كول العادي (من غير إنفرتر) ${c.hp} حصان ${c.mode}. فيه فريون R-32 وتحكم من الموبايل وتبريد لحد 55 درجة برّه، من غير ما تدفع فرق سعر الإنفرتر.`
      : `The fixed-speed Carrier XCOOL, ${c.hp} HP, ${c.mode}. You get R-32 refrigerant, phone control and cooling at up to 55°C outdoors without paying the inverter premium.`,
    c.ar
      ? `مناسب ل${c.place}، وخصوصًا لو بتشغّله ساعات قليلة في اليوم. لو هيشتغل أكتر من 6 ساعات، قارنه بإكس كول إنفرتر.`
      : `Suits ${c.place}, especially if you run it a few hours a day. For more than about 6 hours a day, compare it with the XCOOL Inverter.`,
  ],
  'xtream-pro': (c) => [
    c.ar
      ? `تكييف ميديا إكستريم برو العادي (من غير إنفرتر) ${c.hp} حصان ${c.mode}. فيه فريون R-32 وتطبيق SmartHome على الموبايل وتبريد لحد 55 درجة برّه، من غير ما تدفع فرق سعر الإنفرتر.`
      : `The fixed-speed Midea Xtream Pro, ${c.hp} HP, ${c.mode}. You get R-32 refrigerant, the SmartHome phone app and cooling at up to 55°C outdoors without paying the inverter premium.`,
    c.ar
      ? `مناسب ل${c.place}، وخصوصًا لو بتشغّله ساعات قليلة في اليوم. لو هيشتغل أكتر من 6 ساعات، قارنه بإيكو ماستر إنفرتر.`
      : `Suits ${c.place}, especially if you run it a few hours a day. For more than about 6 hours a day, compare it with the EcoMaster Inverter.`,
  ],
  'xcool-inverter': (c) => [
    `${c.ar ? `تكييف كاريير إكس كول إنفرتر ${c.hp} حصان ${c.mode}، مناسب ل${c.place}.` : `The Carrier XCOOL Inverter, ${c.hp} HP, ${c.mode}, for ${c.place}.`} ${HOW_INVERTER[c.ar ? 0 : 1]}`,
    inverterProof(c, ['إكس كول العادي', 'the fixed-speed XCOOL']),
  ],
  ecomaster: (c) => [
    `${c.ar ? `تكييف ميديا AI إيكو ماستر إنفرتر ${c.hp} حصان ${c.mode}، مناسب ل${c.place}.` : `The Midea AI EcoMaster Inverter, ${c.hp} HP, ${c.mode}, for ${c.place}.`} ${HOW_INVERTER[c.ar ? 0 : 1]}`,
    inverterProof(c, ['إكستريم برو العادي', 'the fixed-speed Xtream Pro']),
  ],
  'optimax-pro': (c) =>
    Number(c.hp) >= 4
      ? [
          c.ar
            ? `تكييف كاريير أوبتيماكس برو ${c.hp} حصان ${c.mode}، للمساحات الكبيرة زي ${c.place}. جهاز حائطي عادي (من غير إنفرتر) بكمبروسر توين روتاري.`
            : `The Carrier Optimax Pro, ${c.hp} HP, ${c.mode}, for bigger spaces such as ${c.place}. A fixed-speed wall unit with a twin rotary compressor.`,
          c.ar
            ? 'لو المكان شغال طول اليوم زي محل أو مكتب، قارنه بأوبتيماكس إنفرتر بنفس القدرة.'
            : 'If the place runs all day, like a shop or an office, compare it with the Optimax Inverter of the same capacity.',
        ]
      : [
          c.ar
            ? `تكييف كاريير أوبتيماكس برو ${c.hp} حصان ${c.mode}، مناسب ل${c.place}. جهاز عادي (من غير إنفرتر) بفريون R410A وكمبروسر تروبيكال للجو الحر.`
            : `The Carrier Optimax Pro, ${c.hp} HP, ${c.mode}, for ${c.place}. A fixed-speed unit with R410A refrigerant and a tropical compressor for hot weather.`,
          c.ar
            ? 'اختاره لو عايز كاريير بسيط في التشغيل والصيانة، والتشغيل عندك ساعات قليلة أو متوسطة.'
            : 'Choose it if you want a Carrier that is simple to run and service, for light to medium daily use.',
        ],
  'optimax-inverter': (c) => [
    `${c.ar ? `تكييف كاريير أوبتيماكس إنفرتر ${c.hp} حصان ${c.mode}، للمساحات الكبيرة زي ${c.place}.` : `The Carrier Optimax Inverter, ${c.hp} HP, ${c.mode}, for bigger spaces such as ${c.place}.`} ${HOW_INVERTER[c.ar ? 0 : 1]}`,
    inverterProof(c, ['أوبتيماكس برو العادي', 'the fixed-speed Optimax Pro']),
  ],
  'mission-pro': (c) => [
    c.ar
      ? `تكييف ميديا ميشن برو ${c.hp} حصان ${c.mode}، مناسب ل${c.place}. جهاز عادي (من غير إنفرتر) بفريون R410A وكمبروسر تروبيكال للجو الحر.`
      : `The Midea Mission Pro, ${c.hp} HP, ${c.mode}, for ${c.place}. A fixed-speed unit with R410A refrigerant and a tropical compressor for hot weather.`,
    c.ar
      ? 'اختاره لو عايز ميديا بسيط في التشغيل والصيانة، والتشغيل عندك ساعات قليلة أو متوسطة.'
      : 'Choose it if you want a Midea that is simple to run and service, for light to medium daily use.',
  ],
  'mission-inverter': (c) => [
    `${c.ar ? `تكييف ميديا ميشن إنفرتر ${c.hp} حصان ${c.mode}، للمساحات الكبيرة زي ${c.place}.` : `The Midea Mission Inverter, ${c.hp} HP, ${c.mode}, for bigger spaces such as ${c.place}.`} ${HOW_INVERTER[c.ar ? 0 : 1]}`,
    c.ar
      ? `كفاءته SEER ${c.s.seer} (درجة ${c.s.grade})، وده بيفرق في الأماكن اللي بتشتغل ساعات طويلة زي المحلات والمكاتب.`
      : `Its SEER is ${c.s.seer} (grade ${c.s.grade}), which matters in places that run for long hours, like shops and offices.`,
  ],
  'classicool-pro': (c) => [
    c.ar
      ? `تكييف كاريير كلاسيكول برو كونسيلد ${c.hp} حصان ${c.mode}، مخفي في السقف. جهاز عادي (من غير إنفرتر) بفريون R410A، للفيلات والشقق الكبيرة والمكاتب والمحلات.`
      : `The Carrier ClassiCool Pro, ${c.hp} HP, ${c.mode}: a concealed ducted unit hidden in the ceiling. Fixed speed, R410A refrigerant, for villas, large flats, offices and shops.`,
    c.ar
      ? 'التركيب محتاج معاينة وتصميم لمجاري الهوا، وبنحدد القدرة والتكلفة بعدها. ابعتلنا رسم المكان على الواتساب ونبدأ منه.'
      : 'It needs a site visit and a duct design, and we set the capacity and the cost after that. Send us the floor plan on WhatsApp to start.',
  ],
  'classicool-inverter': (c) => [
    c.ar
      ? `تكييف كاريير كلاسيكول إنفرتر كونسيلد ${c.hp} حصان ${c.mode}، مخفي في السقف. إنفرتر بفريون R410A، للفيلات والشقق الكبيرة والمكاتب والمحلات اللي بتشغّل التكييف ساعات طويلة.`
      : `The Carrier ClassiCool Inverter, ${c.hp} HP, ${c.mode}: a concealed ducted unit hidden in the ceiling. Inverter, R410A refrigerant, for villas, large flats, offices and shops that run it for long hours.`,
    c.ar
      ? 'التركيب محتاج معاينة وتصميم لمجاري الهوا، وبنحدد القدرة والتكلفة بعدها. ابعتلنا رسم المكان على الواتساب ونبدأ منه.'
      : 'It needs a site visit and a duct design, and we set the capacity and the cost after that. Send us the floor plan on WhatsApp to start.',
  ],
};

function modeLine(p: Product, s: AcSpec, ar: boolean): string {
  if (/concealed/i.test(p.name_en || '')) return '';
  if (!p.hot) {
    return ar ? 'النسخة دي للتبريد بس. لو محتاج تدفئة في الشتا، شوف نسخة البارد ساخن من نفس الموديل.' : 'This version only cools. For winter heating, see the cool/heat version of the same model.';
  }
  if (!s.heatBtu) return ar ? 'بيبرّد في الصيف وبيدفّي في الشتا.' : 'It cools in summer and heats in winter.';
  return ar ? `بيبرّد في الصيف، وبيدفّي في الشتا بقدرة ${n(s.heatBtu)} وحدة حرارية في الساعة.` : `It cools in summer and heats in winter with ${n(s.heatBtu)} BTU/h.`;
}

/** The reviewed text of a model we know, or null for a product added later. */
export function productText(p: Product, lang: Lang): ProductText | null {
  const key = seriesKey(p);
  const s = specFor(p);
  if (!key || !s) return null;
  const ar = lang === 'ar';
  const i = ar ? 0 : 1;
  const hp = String(Number(p.power_hp));
  const c: Ctx = {
    ar,
    hp,
    mode: p.hot ? (ar ? 'بارد ساخن' : 'cool and heat') : ar ? 'بارد فقط' : 'cool only',
    place: PLACE[hp]?.[i] ?? '',
    s,
    twin: fixedTwin(p),
  };
  const features = key === 'optimax-pro' && Number(hp) >= 4 ? OPTIMAX_BIG : FEATURES[key];
  return {
    paragraphs: [...INTRO[key](c), modeLine(p, s, ar)].filter(Boolean),
    features: features.map((f) => f[i]),
  };
}

/** Plain text of the same description, for structured data, the assistant and the compare table. */
export function textBlock(t: ProductText, lang: Lang): string {
  return `${t.paragraphs.join('\n\n')}\n\n${lang === 'ar' ? 'المميزات:' : 'Features:'}\n${t.features.map((f) => `• ${f}`).join('\n')}`;
}

// ---- Which stored texts were reviewed ----
// Fingerprint of the Arabic text and the smart/plasma/ai switches of every product as they were in the database
// on 22-12-2026. While a product still has that text, the reviewed one is shown. As soon as someone edits it
// in the admin panel the fingerprint no longer matches and the edited text is shown instead.
const REVIEWED: Record<string, [text: string, flags: string]> = {
  '075ed561': ['13on298', '000'],
  '0a9cbd99': ['8gwnx4', '000'],
  '0f3e5190': ['rrvfcy', '110'],
  '1262dd3b': ['oibaa7', '110'],
  '186d995a': ['1rpd0tc', '000'],
  '2649f336': ['mi0aw2', '000'],
  '29a8b6c1': ['1azblc5', '000'],
  '2cc76a64': ['1dxl8x9', '000'],
  '2e1f865b': ['102d6dt', '110'],
  '3310c080': ['etu5vj', '000'],
  '366b721d': ['qh4o9b', '110'],
  '44d9ae69': ['1533btu', '110'],
  '4644c138': ['13pux3l', '000'],
  '5a633066': ['12kg5o6', '000'],
  '5afc8596': ['dxfuc6', '000'],
  '60bf239f': ['15c67lq', '000'],
  '65ce5ad5': ['z78ote', '110'],
  '66d749b7': ['1liz8z1', '000'],
  '68e97e52': ['1ropge7', '110'],
  '70203b88': ['wkyhi1', '000'],
  '72c3994c': ['kq40gx', '000'],
  '73f2ffcc': ['hfuz33', '110'],
  '767e0a56': ['1ycft44', '000'],
  '7ab451c3': ['1kqy9fh', '000'],
  '8b3be4af': ['r9y6iu', '111'],
  '8d6458cf': ['ps2u0c', '000'],
  '9124c7c7': ['1yjwz3e', '000'],
  '915b4885': ['e1ayg5', '000'],
  '92b13053': ['vc64q2', '110'],
  '94addd22': ['a2msac', '000'],
  '98ba0626': ['1ephfg6', '000'],
  '9976c9c4': ['bfs6ck', '111'],
  '9da3d24c': ['1qlb040', '111'],
  'a50c0fab': ['wqkwmj', '010'],
  'aabf4330': ['tmziyv', '111'],
  'ac0d0336': ['55pek7', '000'],
  'acc2a76c': ['ey38h3', '000'],
  'af9518da': ['69hh1h', '111'],
  'afb6f2d0': ['1s5uu33', '000'],
  'b0a51e4f': ['1lpwwe1', '110'],
  'b1f8b881': ['j71bwf', '000'],
  'b4fae391': ['lhkof5', '110'],
  'b9cc9e40': ['1j3471z', '000'],
  'bf94304e': ['eeu577', '000'],
  'c9ed18c7': ['1a3zbpu', '000'],
  'd0db7f7f': ['dxgrob', '000'],
  'd7a288ca': ['1en7u9b', '110'],
  'dbed0f44': ['1c8w6pp', '111'],
  'dd0129cc': ['kagtg0', '000'],
  'e33d37b7': ['di3cmx', '110'],
  'e619028a': ['1onqd13', '000'],
  'eaa74cd6': ['1pgqo9', '000'],
  'ed194ed0': ['8ou3me', '111'],
  'ee838448': ['1i1u69z', '000'],
  'f7a46f80': ['1hctrmt', '000'],
  'fc50e8c6': ['19ewpxd', '110'],
};

function fingerprint(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

/** True when the stored text is empty or still the old one that the reviewed text replaces. */
export function usesReviewedText(raw: Pick<Product, 'id' | 'description_ar'>): boolean {
  const text = (raw.description_ar || '').trim();
  return !text || REVIEWED[raw.id.slice(0, 8)]?.[0] === fingerprint(text);
}

export function usesReviewedFlags(raw: Pick<Product, 'id' | 'smart' | 'plasma' | 'ai'>): boolean {
  return REVIEWED[raw.id.slice(0, 8)]?.[1] === `${+!!raw.smart}${+!!raw.plasma}${+!!raw.ai}`;
}
