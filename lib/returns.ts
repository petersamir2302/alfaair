import type { InfoPageData } from '@/lib/info-pages';
import { BUSINESS, SITE_URL } from '@/lib/site';

// Return and exchange policy, approved by the owner on 2026-12-23. Based on Egypt's consumer protection law 181/2018.
// The two languages and RETURN_POLICY_LD must always say the same thing.
// Linked quietly on purpose (owner's wish): the footer's last line only, not the order form.
export const RETURNS_PATH = '/returns';

export const RETURNS_PAGE: InfoPageData = {
  path: RETURNS_PATH,
  crumb: 'سياسة الاسترجاع',
  title: 'سياسة الاستبدال والاسترجاع',
  h1: 'سياسة الاستبدال والاسترجاع',
  description: 'سياسة الاستبدال والاسترجاع في ألفا إير: 14 يوم لو غيّرت رأيك والجهاز ماتركّبش، و30 يوم لو فيه عيب حتى لو اتركّب.',
  updated: '2026-12-23',
  published: '2026-12-23',
  intro: 'السياسة دي لكل عميل بيشتري تكييف لاستخدامه من ألفا إير، من الموقع أو الواتساب أو المحل. بيع الجملة للتجار ليه اتفاق منفصل. آخر تحديث: 23 ديسمبر 2026.',
  sections: [
    {
      h: 'باختصار',
      list: [
        'غيّرت رأيك والجهاز لسه ماتركّبش: قدامك 14 يوم من يوم الاستلام.',
        'الجهاز فيه عيب أو مش مطابق للمواصفات: قدامك 30 يوم من يوم الاستلام، حتى لو اتركّب.',
        'بعد الـ 30 يوم: ضمان الوكيل شغال معاك.',
        'فلوسك بترجع خلال 7 أيام بحد أقصى من يوم ما الجهاز يرجعلنا.',
      ],
    },
    {
      h: '1. قبل التوصيل',
      p: [
        'تقدر تعدّل طلبك أو تلغيه قبل ما الجهاز يوصلك، من غير أي مصاريف. ولو دفعت مبلغ مقدم بيرجعلك كامل.',
        'لو اتأخرنا عن ميعاد التوصيل اللي اتفقنا عليه، من حقك تلغي الطلب وتاخد فلوسك كاملة. ولو ماكناش اتفقنا على ميعاد، أقصى مدة 30 يوم.',
      ],
    },
    {
      h: '2. غيّرت رأيك بعد الاستلام (14 يوم)',
      p: [
        'من حقك ترجّع الجهاز أو تبدّله خلال 14 يوم من يوم الاستلام، ومش مطلوب منك تقول السبب، بشرط إن الجهاز لسه ماتركّبش، والوحدتين بحالتهم زي ما استلمتهم، والريموت والملحقات وشهادة الضمان موجودين، ومعاك الفاتورة أو أي إثبات للشراء.',
        'فتح الكرتونة لوحده مش سبب إننا نرفض الاسترجاع، بس حافظ عليها عشان الجهاز يتنقل سليم.',
        'مصاريف النقل: لو طلبت من الموقع أو الواتساب، نقل الجهاز المرتجع عليك، وبنقولك التكلفة قبل ما نتحرك. لو اشتريت من المحل، مش هتدفع حاجة.',
      ],
    },
    {
      h: '3. الجهاز فيه عيب أو مش مطابق (30 يوم)',
      p: [
        'لو ظهر عيب في الجهاز، أو طلع غير الموديل أو المواصفات اللي اتفقنا عليها، كلّمنا خلال 30 يوم من يوم الاستلام. انت اللي بتختار: جهاز بديل جديد من نفس الموديل، أو ترجّع الجهاز وتاخد فلوسك كاملة.',
        'ده بيسري حتى لو الجهاز اتركّب. الفك والنقل وتركيب البديل علينا.',
      ],
    },
    {
      h: '4. بعد الـ 30 يوم',
      p: [
        `جهازك عليه ضمان الوكيل، وأغلب الموديلات ضمانها 5 سنين. مدة ضمان كل موديل مكتوبة في صفحته. للصيانة كلّمنا على ${BUSINESS.phone2Display}.`,
        'لو نفس العيب اتكرر أكتر من مرتين في أول سنة، من حقك جهاز جديد أو فلوسك.',
      ],
    },
    {
      h: '5. اللي مابيرجعش',
      list: [
        'تكييف اتركّب ومفيهوش عيب، لأنه مابيرجعش لحالته الأولى.',
        'جهاز اتكسر أو اتغيّرت حالته أو ناقص منه حاجة بسبب الاستخدام أو النقل بعد الاستلام.',
        'مواسير أو صاج أو خامات اتقطعت أو اتعملت مخصوص على مقاس مكانك.',
        'أجرة تركيب أو صيانة اتعملت فعلًا، إلا لو الجهاز طلع فيه عيب أو الشغل نفسه فيه مشكلة.',
      ],
    },
    {
      h: '6. ترجّع إزاي',
      ordered: true,
      list: [
        `كلّمنا على واتساب أو تليفون ${BUSINESS.phoneDisplay}، ${BUSINESS.hoursAr}.`,
        'قولنا اسمك ورقم تليفونك والموديل والسبب. لو فيه عيب، ابعت صورة أو فيديو.',
        'نتفق على ميعاد نعاين فيه الجهاز أو نستلمه.',
        'فلوسك بترجع بنفس طريقة الدفع خلال 7 أيام بحد أقصى من يوم ما الجهاز يرجعلنا. ولو تحب طريقة تانية، نتفق عليها.',
      ],
    },
    {
      h: '7. حقوقك في القانون',
      p: [
        'السياسة دي مابتقللش أي حق ليك في قانون حماية المستهلك رقم 181 لسنة 2018. لو ماوصلناش لحل، تقدر تكلّم جهاز حماية المستهلك على 19588.',
        `ألفا إير: ${BUSINESS.streetAr}، القاهرة.`,
      ],
    },
  ],
  faq: [],
  waText: 'السلام عليكم، عندي سؤال عن استرجاع أو استبدال جهاز',
  phone: 'sales',
};

export const RETURNS_PAGE_EN: InfoPageData = {
  path: RETURNS_PATH,
  crumb: 'Return policy',
  title: 'Return and Exchange Policy',
  h1: 'Return and exchange policy',
  description: 'Alfa Air’s return and exchange policy: 14 days if you change your mind and the unit is not installed, 30 days for a defect even after installation.',
  updated: '2026-12-23',
  published: '2026-12-23',
  intro: 'This policy covers every customer who buys an air conditioner from Alfa Air for their own use, on the website, on WhatsApp or in the shop. Wholesale to traders has a separate agreement. Last updated: 23 December 2026.',
  sections: [
    {
      h: 'In short',
      list: [
        'You changed your mind and the unit is not installed yet: 14 days from delivery.',
        'The unit is defective or not as specified: 30 days from delivery, even if it is installed.',
        'After 30 days: the agent warranty covers you.',
        'Your money is returned within 7 days at most from the day the unit is back with us.',
      ],
    },
    {
      h: '1. Before delivery',
      p: [
        'You can change or cancel your order before the unit reaches you, at no cost. Any amount paid in advance is returned in full.',
        'If we miss the agreed delivery date, you can cancel and get all your money back. If no date was agreed, the longest wait is 30 days.',
      ],
    },
    {
      h: '2. You changed your mind after delivery (14 days)',
      p: [
        'You can return or exchange the unit within 14 days of delivery without giving a reason, provided that it has not been installed, both units are in the condition you received them, the remote, accessories and warranty certificate are included, and you have the invoice or any proof of purchase.',
        'Opening the box is not on its own a reason for us to refuse a return, but please keep it so the unit can be moved safely.',
        'Transport: if you ordered on the website or WhatsApp, you pay to transport the returned unit, and we tell you the cost before we move it. If you bought in the shop, you pay nothing.',
      ],
    },
    {
      h: '3. The unit is defective or not as specified (30 days)',
      p: [
        'If the unit has a defect, or is not the model or specification we agreed on, contact us within 30 days of delivery. The choice is yours: a new replacement of the same model, or return the unit for a full refund.',
        'This applies even if the unit is installed. Removal, transport and installing the replacement are on us.',
      ],
    },
    {
      h: '4. After 30 days',
      p: [
        `Your unit has the agent warranty, which is 5 years for most models. Each model’s warranty is on its page. For service, call ${BUSINESS.phone2Display}.`,
        'If the same defect comes back more than twice in the first year, you are entitled to a new unit or your money back.',
      ],
    },
    {
      h: '5. What cannot be returned',
      list: [
        'A unit that has been installed and has no defect, because it cannot go back to its original condition.',
        'A unit that was broken, altered or has missing parts because of use or transport after delivery.',
        'Pipes, ductwork or materials cut or made to measure for your place.',
        'Installation or service work already done, unless the unit is defective or the work itself has a problem.',
      ],
    },
    {
      h: '6. How to return',
      ordered: true,
      list: [
        `Contact us on WhatsApp or by phone on ${BUSINESS.phoneDisplay}. ${BUSINESS.hoursEn}.`,
        'Tell us your name, phone number, the model and the reason. For a defect, send a photo or video.',
        'We agree on a time to inspect the unit or collect it.',
        'Your money is returned the same way you paid, within 7 days at most from the day the unit is back with us. If you prefer another way, we can agree on it.',
      ],
    },
    {
      h: '7. Your legal rights',
      p: [
        'This policy does not reduce any right you have under Egypt’s Consumer Protection Law No. 181 of 2018. If we cannot reach a solution, you can call the Consumer Protection Agency on 19588.',
        `Alfa Air: ${BUSINESS.streetEn}, Cairo, Egypt.`,
      ],
    },
  ],
  faq: [],
  waText: 'Hello, I have a question about returning or exchanging a unit',
  phone: 'sales',
};

/** The same policy for Google (schema.org), used on every product offer and on the business. */
export const RETURN_POLICY_LD = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: 'EG',
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 14,
  // How the unit comes back: to the shop in Ain Shams, or picked up / sent back by delivery for online orders (section 6 of the policy).
  returnMethod: ['https://schema.org/ReturnInStore', 'https://schema.org/ReturnByMail'],
  customerRemorseReturnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
  itemDefectReturnFees: 'https://schema.org/FreeReturn',
  returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
  refundType: ['https://schema.org/FullRefund', 'https://schema.org/ExchangeRefund'],
  merchantReturnLink: `${SITE_URL}${RETURNS_PATH}`,
};
