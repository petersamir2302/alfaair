import type { Product } from '@/lib/supabase/types';
import { isConcealed } from '@/lib/catalog';
import { roomSizeFor } from '@/lib/rooms';
import type { AcSpec } from '@/lib/specs';
import type { Lang } from '@/lib/locale';

// Text for the "listen" button. Written to be heard: numbers a voice would stumble on are spelled out,
// and only what a buyer needs is read, not the whole table.
const HP_AR: Record<string, string> = {
  '1.5': 'واحد ونص حصان',
  '2.25': 'اتنين وربع حصان',
  '3': 'تلاتة حصان',
  '4': 'أربعة حصان',
  '5': 'خمسة حصان',
  '6': 'ستة حصان',
  '7.5': 'سبعة ونص حصان',
};
const GRADE_AR: Record<string, string> = { S1: 'إس واحد', S4: 'إس أربعة', S5: 'إس خمسة' };

export function speechText(p: Product, spec: AcSpec | null, series: string, lang: Lang): string {
  const ar = lang === 'ar';
  const hp = String(Number(p.power_hp));
  const room = roomSizeFor(p);
  const seer = spec?.seer;
  // The series name often says "inverter" or "concealed" already; don't say it twice.
  const inverter = p.inverter && !/إنفرتر|inverter/i.test(series);
  const concealed = isConcealed(p);
  const parts = ar
    ? [
        `تكييف ${series.replace(/\bAI\b/, 'إيه آي').replace(/\s*كونسيلد.*$/, '')}، ${HP_AR[hp] ?? `${hp} حصان`}، ${p.hot ? 'بارد ساخن' : 'بارد فقط'}${inverter ? '، إنفرتر' : ''}${concealed ? '، كونسيلد مخفي في السقف' : ''}`,
        p.price ? `سعره ${Math.round(p.price)} جنيه، من غير التوصيل والتركيب` : '',
        room ? `مناسب لأوضة لحد حوالي ${room.to} متر` : '',
        spec?.maxTemp ? `بيبرّد في حر لحد ${spec.maxTemp} درجة برّه` : '',
        spec?.watt ? `بيسحب ${spec.watt} وات في التبريد` : '',
        seer && spec?.grade ? `درجة كفاءة الكهربا ${GRADE_AR[spec.grade] ?? spec.grade}` : '',
        p.smart ? 'بتتحكم فيه من الموبايل' : '',
        p.plasma ? 'وفيه أيونايزر لتنقية الهوا' : '',
        p.warranty_years ? `الضمان ${p.warranty_years} سنين من الوكيل` : '',
        'للطلب، ابعتلنا على الواتساب من الزرار اللي في الصفحة',
      ]
    : [
        `${series.replace(/\s*\(concealed\)$/, '')}, ${hp} horsepower, ${p.hot ? 'cooling and heating' : 'cooling only'}${inverter ? ', inverter' : ''}${concealed ? ', concealed in the ceiling' : ''}`,
        p.price ? `The price is ${Math.round(p.price)} Egyptian pounds, without delivery and installation` : '',
        room ? `It suits a room of up to about ${room.to} square metres` : '',
        spec?.maxTemp ? `It keeps cooling at up to ${spec.maxTemp} degrees outdoors` : '',
        spec?.watt ? `It draws ${spec.watt} watts when cooling` : '',
        seer && spec?.grade ? `Its energy grade is ${spec.grade.replace('S', 'S ')}` : '',
        p.smart ? 'You can control it from your phone' : '',
        p.plasma ? 'It has an ionizer to purify the air' : '',
        p.warranty_years ? `The agent warranty is ${p.warranty_years} years` : '',
        'To order, message us on WhatsApp with the button on this page',
      ];
  return parts.filter(Boolean).join('. ') + '.';
}
