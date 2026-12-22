import { SiteBackdrop } from '@/components/SiteBackdrop';
import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import { CompareProvider } from "@/components/CompareProvider";
import { FavoriteProvider } from "@/components/FavoriteProvider";
import { CartProvider } from "@/components/CartProvider";
import { ContactFAB } from "@/components/ContactFAB";
import { SiteAssistant } from "@/components/SiteAssistant";
import { ASSISTANT_LIVE, assistantEnabled } from "@/lib/assistant";
import { Loader } from "@/components/Loader";
import { GoogleTagManager, GoogleTagManagerNoscript } from "@/components/GoogleTagManager";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { Cairo } from "next/font/google";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { RevealObserver } from "@/components/RevealObserver";
import { TiltObserver } from "@/components/TiltObserver";
import { OG_IMAGE, SITE_URL } from "@/lib/site";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ألفا إير | أسعار تكييفات كاريير وميديا في مصر - موزع معتمد",
    template: "%s | ألفا إير Alfa Air",
  },
  description:
    "ألفا إير موزع معتمد لتكييفات كاريير وميديا في مصر. أسعار أقل من أغلب المتاجر، ضمان الوكيل، وتوصيل وتركيب في القاهرة الكبرى.",
  applicationName: "Alfa Air",
  authors: [{ name: "Alfa Air" }],
  creator: "Alfa Air",
  publisher: "Alfa Air",
  formatDetection: { email: false, address: false, telephone: false },
  openGraph: {
    type: "website",
    locale: "ar_EG",
    url: SITE_URL,
    siteName: "Alfa Air ألفا إير",
    title: "ألفا إير | أسعار تكييفات كاريير وميديا في مصر",
    description: "تكييفات كاريير وميديا بسعر الموزع المعتمد، ضمان الوكيل، توصيل وتركيب في القاهرة الكبرى.",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "ألفا إير | تكييفات كاريير وميديا",
    description: "تكييفات كاريير وميديا بسعر الموزع المعتمد في مصر",
    images: [OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 },
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
  category: "Air Conditioning & HVAC",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`light scroll-smooth ${cairo.variable}`}>
      <body className="text-slate-900 font-sans overflow-x-hidden">
        <SiteBackdrop />
        <GoogleAnalytics />
        <GoogleTagManager />
        <GoogleTagManagerNoscript />
        <LanguageProvider>
          <CompareProvider>
            <FavoriteProvider>
              <CartProvider>
                <Suspense fallback={null}>
                  <Loader />
                </Suspense>
                {children}
                <RevealObserver />
                <TiltObserver />
                <Footer />
                <ContactFAB />
                {assistantEnabled() && <SiteAssistant live={ASSISTANT_LIVE} />}
              </CartProvider>
            </FavoriteProvider>
          </CompareProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

