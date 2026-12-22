import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { BUSINESS, OG_IMAGE, SITE_URL, whatsappLink } from '@/lib/site';
import { JsonLd, breadcrumbJsonLd, businessJsonLd } from '@/lib/seo';

const PATH = '/about';
const TITLE = 'مين ألفا إير؟ موزع معتمد لكاريير وميديا';
const DESCRIPTION =
  'ألفا إير موزع معتمد لتكييفات كاريير وميديا في القاهرة: بيع وتوصيل وتركيب وصيانة، بضمان الوكيل. العنوان والتليفونات والمواعيد والمناطق.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}${PATH}` },
  openGraph: { url: `${SITE_URL}${PATH}`, title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
};

const card = 'rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-8';
const h2 = 'mb-3 text-xl font-extrabold text-slate-900 md:text-2xl';
const link = 'font-semibold text-sky-800 hover:underline';

export default function AboutPage() {
  return (
    <main className="min-h-screen">
      <JsonLd data={businessJsonLd()} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          url: `${SITE_URL}${PATH}`,
          name: TITLE,
          inLanguage: 'ar-EG',
          mainEntity: { '@id': `${SITE_URL}/#business` },
        }}
      />
      <JsonLd data={breadcrumbJsonLd([{ name: 'الرئيسية', path: '/' }, { name: 'مين ألفا إير', path: PATH }])} />
      <Header />
      <div className="container mx-auto max-w-5xl px-4 pb-10 pt-20 md:pt-28">
        <nav className="mb-3 text-sm text-slate-500" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-slate-900">الرئيسية</Link> <span className="mx-1">/</span>
          <span className="font-semibold text-slate-800">مين ألفا إير</span>
        </nav>
        <h1 className="mb-3 text-2xl font-extrabold !leading-[1.35] text-slate-900 md:text-4xl">مين ألفا إير؟</h1>
        <p className="mb-6 max-w-3xl text-lg leading-relaxed text-slate-700">
          ألفا إير (Alfa Air) شركة تكييفات في القاهرة، وموزع معتمد لكاريير وميديا في مصر. بنبيع التكييف ونوصّله ونركّبه ونعمل صيانته، في القاهرة الكبرى كلها. عندنا أكتر من 16 سنة خبرة، واشترى مننا أكتر من 5,000 عميل.
        </p>

        <div className="grid gap-5 md:grid-cols-2">
          <section className={card}>
            <h2 className={h2}>بنبيع إيه</h2>
            <ul className="grid list-disc gap-2 pr-5 leading-relaxed text-slate-700">
              <li><Link href="/ac/carrier" className={link}>تكييفات كاريير</Link> و<Link href="/ac/midea" className={link}>تكييفات ميديا</Link> بس، وكلها جديدة بضمان الوكيل.</li>
              <li>سبليت حائطي من 1.5 لحد 5 حصان، بارد فقط وبارد ساخن.</li>
              <li><Link href="/ac/inverter" className={link}>إنفرتر</Link> وعادي.</li>
              <li><Link href="/ac/concealed" className={link}>كونسيلد مخفي في السقف</Link> لحد 7.5 حصان.</li>
            </ul>
            <p className="mt-4 text-slate-700">كل الأسعار مكتوبة في <Link href="/prices" className={link}>جدول أسعار التكييفات</Link>.</p>
          </section>

          <section className={card}>
            <h2 className={h2}>بنعمل إيه تاني</h2>
            <ul className="grid list-disc gap-2 pr-5 leading-relaxed text-slate-700">
              <li><Link href="/ac-installation" className={link}>توصيل وتركيب</Link>، من 700 لـ 2,000 جنيه حسب القدرة والمكان.</li>
              <li>تأسيس التكييف قبل التشطيب.</li>
              <li><Link href="/ac-maintenance" className={link}>صيانة دورية وإصلاح أعطال</Link>.</li>
              <li>معاينة وترشيح القدرة المناسبة للبيت أو المكتب أو المحل.</li>
            </ul>
            <p className="mt-4 text-slate-700">مش عارف محتاج كام حصان؟ جرّب <Link href="/calculator" className={link}>حاسبة قدرة التكييف</Link>.</p>
          </section>

          <section className={card}>
            <h2 className={h2}>العنوان والمواعيد</h2>
            <dl className="grid gap-3 text-slate-700">
              <div><dt className="font-bold text-slate-900">العنوان</dt><dd>{BUSINESS.streetAr}، القاهرة</dd></div>
              <div><dt className="font-bold text-slate-900">المواعيد</dt><dd>{BUSINESS.hoursAr}</dd></div>
              <div><dt className="font-bold text-slate-900">المبيعات والواتساب</dt><dd><a href={`tel:${BUSINESS.phone}`} className={link} dir="ltr">{BUSINESS.phoneDisplay}</a></dd></div>
              <div><dt className="font-bold text-slate-900">الصيانة</dt><dd><a href={`tel:${BUSINESS.phone2}`} className={link} dir="ltr">{BUSINESS.phone2Display}</a></dd></div>
              <div><dt className="font-bold text-slate-900">الإيميل</dt><dd><a href={`mailto:${BUSINESS.email}`} className={`${link} break-all`}>{BUSINESS.email}</a></dd></div>
            </dl>
          </section>

          <section className={card}>
            <h2 className={h2}>بنوصل لفين</h2>
            <p className="leading-relaxed text-slate-700">القاهرة الكبرى كلها، ومنها: {BUSINESS.areasAr.slice(1).join('، ')}.</p>
            <p className="mt-4 text-slate-700">التفاصيل في <Link href="/areas" className={link}>صفحة المناطق</Link>.</p>
          </section>
        </div>

        <section className={`${card} mt-5`}>
          <h2 className={h2}>إزاي تتأكد إنك بتكلم ألفا إير</h2>
          <p className="leading-relaxed text-slate-700">
            موقعنا الوحيد alfaair.net، ورقم المبيعات والواتساب <span dir="ltr">{BUSINESS.phoneDisplay}</span>، ورقم الصيانة <span dir="ltr">{BUSINESS.phone2Display}</span>. فيه شركات تانية اسمها قريب مننا في مصر وبرّه، ومالناش علاقة بيها. ولو لسه بتختار بين الشركات، شوف <Link href="/choose-ac-company" className={link}>8 حاجات تتأكد منها قبل ما تدفع</Link>.
          </p>
        </section>

        <section className={`${card} mt-5`}>
          <h2 className={h2}>بتشتري إزاي</h2>
          <ol className="grid list-decimal gap-2 pr-5 leading-relaxed text-slate-700">
            <li>تختار الموديل من الموقع، أو تبعتلنا مساحة المكان ونرشّحلك.</li>
            <li>نقولك سعر الجهاز والتوصيل والتركيب بالظبط قبل ما تأكد.</li>
            <li>نوصّل ونركّب، والجهاز بضمان الوكيل. أغلب الموديلات ضمانها 5 سنين على الجهاز.</li>
          </ol>
          <a href={whatsappLink('السلام عليكم، عايز أسأل عن تكييف.')} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block rounded-xl bg-[#25D366] px-6 py-3 font-bold text-white">
            كلمنا على واتساب
          </a>
        </section>
      </div>
    </main>
  );
}
