import type { Metadata } from 'next';
import Link from '@/components/LocalLink';
import { Header } from '@/components/Header';
import { Crumbs, homeCrumb } from './Crumbs';
import { BUSINESS, OG_IMAGE, SITE_URL, whatsappLink } from '@/lib/site';
import { absoluteUrl, alternatesFor, type Lang } from '@/lib/locale';
import { JsonLd, businessJsonLd } from '@/lib/seo';

const PATH = '/about';
const TEXT = {
  ar: {
    title: 'مين ألفا إير؟ موزع معتمد لكاريير وميديا',
    description: 'ألفا إير موزع معتمد لتكييفات كاريير وميديا في القاهرة: بيع وتوصيل وتركيب وصيانة، بضمان الوكيل. العنوان والتليفونات والمواعيد والمناطق.',
  },
  en: {
    title: 'About Alfa Air: Authorized Carrier & Midea Distributor',
    description: 'Alfa Air is an authorized Carrier and Midea distributor in Cairo: sales, delivery, installation and maintenance with agent warranty. Address, phones and hours.',
  },
};

export function aboutMetadata(lang: Lang): Metadata {
  const { title, description } = TEXT[lang];
  return {
    title,
    description,
    alternates: alternatesFor(PATH, lang),
    openGraph: { url: absoluteUrl(PATH, lang), title, description, images: [OG_IMAGE] },
  };
}

const card = 'rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-8';
const h2 = 'mb-3 text-xl font-extrabold text-slate-900 md:text-2xl';
const link = 'font-semibold text-sky-800 hover:underline';
const ul = 'grid list-disc gap-2 ps-5 leading-relaxed text-slate-700';

export function AboutView({ lang }: { lang: Lang }) {
  const ar = lang === 'ar';
  const contact: [string, React.ReactNode][] = [
    [ar ? 'العنوان' : 'Address', ar ? `${BUSINESS.streetAr}، القاهرة` : `${BUSINESS.streetEn}, Cairo`],
    [ar ? 'المواعيد' : 'Hours', ar ? BUSINESS.hoursAr : BUSINESS.hoursEn],
    [ar ? 'المبيعات والواتساب' : 'Sales and WhatsApp', <a key="s" href={`tel:${BUSINESS.phone}`} className={link} dir="ltr">{BUSINESS.phoneDisplay}</a>],
    [ar ? 'الصيانة' : 'Service', <a key="m" href={`tel:${BUSINESS.phone2}`} className={link} dir="ltr">{BUSINESS.phone2Display}</a>],
    [ar ? 'الإيميل' : 'Email', <a key="e" href={`mailto:${BUSINESS.email}`} className={`${link} break-all`}>{BUSINESS.email}</a>],
  ];
  return (
    <main className="min-h-screen">
      <JsonLd data={businessJsonLd(lang)} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          url: absoluteUrl(PATH, lang),
          name: TEXT[lang].title,
          inLanguage: ar ? 'ar-EG' : 'en-EG',
          mainEntity: { '@id': `${SITE_URL}/#business` },
        }}
      />
      <Header />
      <div className="container mx-auto max-w-5xl px-4 pb-10 pt-20 md:pt-28">
        <Crumbs items={[homeCrumb(lang), { name: ar ? 'مين ألفا إير' : 'About Alfa Air', path: PATH }]} lang={lang} />
        <h1 className="mb-3 text-2xl font-extrabold !leading-[1.35] text-slate-900 md:text-4xl">{ar ? 'مين ألفا إير؟' : 'About Alfa Air'}</h1>
        <p className="mb-6 max-w-3xl text-lg leading-relaxed text-slate-700">
          {ar
            ? 'ألفا إير (Alfa Air) شركة تكييفات في القاهرة، وموزع معتمد لكاريير وميديا في مصر. بنبيع التكييف ونوصّله ونركّبه ونعمل صيانته، في القاهرة الكبرى كلها. عندنا أكتر من 16 سنة خبرة، واشترى مننا أكتر من 5,000 عميل.'
            : 'Alfa Air (ألفا إير) is an air conditioning company in Cairo and an authorized Carrier and Midea distributor in Egypt. We sell, deliver, install and service air conditioners across Greater Cairo. We have more than 16 years of experience and more than 5,000 customers.'}
        </p>

        <div className="grid gap-5 md:grid-cols-2">
          <section className={card}>
            <h2 className={h2}>{ar ? 'بنبيع إيه' : 'What we sell'}</h2>
            {ar ? (
              <ul className={ul}>
                <li><Link href="/ac/carrier" className={link}>تكييفات كاريير</Link> و<Link href="/ac/midea" className={link}>تكييفات ميديا</Link> بس، وكلها جديدة بضمان الوكيل.</li>
                <li>سبليت حائطي من 1.5 لحد 5 حصان، بارد فقط وبارد ساخن.</li>
                <li><Link href="/ac/inverter" className={link}>إنفرتر</Link> وعادي.</li>
                <li><Link href="/ac/concealed" className={link}>كونسيلد مخفي في السقف</Link> لحد 7.5 حصان.</li>
              </ul>
            ) : (
              <ul className={ul}>
                <li><Link href="/ac/carrier" className={link}>Carrier</Link> and <Link href="/ac/midea" className={link}>Midea</Link> only, all new with the agent warranty.</li>
                <li>Wall-mounted splits from 1.5 to 5 HP, cool only and cool/heat.</li>
                <li><Link href="/ac/inverter" className={link}>Inverter</Link> and fixed speed.</li>
                <li><Link href="/ac/concealed" className={link}>Concealed ducted units</Link> up to 7.5 HP.</li>
              </ul>
            )}
            <p className="mt-4 text-slate-700">{ar ? 'كل الأسعار مكتوبة في ' : 'Every price is in the '}<Link href="/prices" className={link}>{ar ? 'جدول أسعار التكييفات' : 'price table'}</Link>.</p>
          </section>

          <section className={card}>
            <h2 className={h2}>{ar ? 'بنعمل إيه تاني' : 'What else we do'}</h2>
            {ar ? (
              <ul className={ul}>
                <li><Link href="/ac-installation" className={link}>توصيل وتركيب</Link>، من 700 لـ 2,000 جنيه حسب القدرة والمكان.</li>
                <li>تأسيس التكييف قبل التشطيب.</li>
                <li><Link href="/ac-maintenance" className={link}>صيانة دورية وإصلاح أعطال</Link>.</li>
                <li>معاينة وترشيح القدرة المناسبة للبيت أو المكتب أو المحل.</li>
              </ul>
            ) : (
              <ul className={ul}>
                <li><Link href="/ac-installation" className={link}>Delivery and installation</Link>, EGP 700 to 2,000 depending on capacity and location.</li>
                <li>AC pipework before finishing.</li>
                <li><Link href="/ac-maintenance" className={link}>Regular maintenance and repairs</Link>.</li>
                <li>Site visits and sizing advice for homes, offices and shops.</li>
              </ul>
            )}
            <p className="mt-4 text-slate-700">{ar ? 'مش عارف محتاج كام حصان؟ جرّب ' : 'Not sure about the size? Try the '}<Link href="/calculator" className={link}>{ar ? 'حاسبة قدرة التكييف' : 'size calculator'}</Link>.</p>
          </section>

          <section className={card}>
            <h2 className={h2}>{ar ? 'العنوان والمواعيد' : 'Address and hours'}</h2>
            <dl className="grid gap-3 text-slate-700">
              {contact.map(([label, value]) => <div key={label}><dt className="font-bold text-slate-900">{label}</dt><dd>{value}</dd></div>)}
            </dl>
          </section>

          <section className={card}>
            <h2 className={h2}>{ar ? 'بنوصل لفين' : 'Where we deliver'}</h2>
            <p className="leading-relaxed text-slate-700">
              {ar ? `القاهرة الكبرى كلها، ومنها: ${BUSINESS.areasAr.slice(1).join('، ')}.` : `All of Greater Cairo, including ${BUSINESS.areasEn.slice(1).join(', ')}.`}
            </p>
            {ar && <p className="mt-4 text-slate-700">التفاصيل في <Link href="/areas" className={link}>صفحة المناطق</Link>.</p>}
          </section>
        </div>

        <section className={`${card} mt-5`}>
          <h2 className={h2}>{ar ? 'إزاي تتأكد إنك بتكلم ألفا إير' : 'How to be sure you are talking to Alfa Air'}</h2>
          {ar ? (
            <p className="leading-relaxed text-slate-700">
              موقعنا الوحيد alfaair.net، ورقم المبيعات والواتساب <span dir="ltr">{BUSINESS.phoneDisplay}</span>، ورقم الصيانة <span dir="ltr">{BUSINESS.phone2Display}</span>. فيه شركات تانية اسمها قريب مننا في مصر وبرّه، ومالناش علاقة بيها. ولو لسه بتختار بين الشركات، شوف <Link href="/choose-ac-company" className={link}>8 حاجات تتأكد منها قبل ما تدفع</Link>.
            </p>
          ) : (
            <p className="leading-relaxed text-slate-700">
              Our only website is alfaair.net. Sales and WhatsApp: {BUSINESS.phoneDisplay}. Service: {BUSINESS.phone2Display}. Other companies in Egypt and abroad have similar names, and we are not related to them. Still comparing companies? See <Link href="/choose-ac-company" className={link}>8 things to check before you pay</Link>.
            </p>
          )}
        </section>

        <section className={`${card} mt-5`}>
          <h2 className={h2}>{ar ? 'بتشتري إزاي' : 'How to buy'}</h2>
          <ol className="grid list-decimal gap-2 ps-5 leading-relaxed text-slate-700">
            {(ar
              ? ['تختار الموديل من الموقع، أو تبعتلنا مساحة المكان ونرشّحلك.', 'نقولك سعر الجهاز والتوصيل والتركيب بالظبط قبل ما تأكد.', 'نوصّل ونركّب، والجهاز بضمان الوكيل. أغلب الموديلات ضمانها 5 سنين على الجهاز.']
              : ['Choose a model on the website, or send us the room size and we’ll recommend one.', 'We tell you the exact price of the unit, delivery and installation before you confirm.', 'We deliver and install, with the agent warranty. Most models have 5 years on the unit.']
            ).map((t) => <li key={t}>{t}</li>)}
          </ol>
          <a href={whatsappLink(ar ? 'السلام عليكم، عايز أسأل عن تكييف.' : 'Hello, I have a question about an air conditioner.')} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block rounded-xl bg-[#25D366] px-6 py-3 font-bold text-white">
            {ar ? 'كلمنا على واتساب' : 'Message us on WhatsApp'}
          </a>
        </section>
      </div>
    </main>
  );
}
