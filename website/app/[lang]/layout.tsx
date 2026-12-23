import type { Metadata } from "next";
import { Geist_Mono, Lexend } from "next/font/google";
import ContactSourceTracker from "../_components/ContactSourceTracker";
import Footer from "../_components/Footer";
import Header from "../_components/Header";
import { languages } from "../_i18n/config";
import { dictionaries } from "../_i18n/dictionaries";
import { resolveLang, type LangProps } from "../_i18n/server";
import { SITE_URL } from "../_lib/site";
import "../globals.css";

const lexend = Lexend({ subsets: ["latin", "vietnamese"], variable: "--font-lexend" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}

export const metadata: Metadata = {
  // Social crawlers need absolute image URLs.
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/branding/tforart-fileforge-icon.svg", type: "image/svg+xml" },
      { url: "/branding/tforart-fileforge-icon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default async function RootLayout({
  children,
  params,
}: LangProps & { children: React.ReactNode }) {
  const lang = await resolveLang(params);

  return (
    <html lang={lang} className={`${lexend.variable} ${geistMono.variable}`}>
      <body className="page-grid flex min-h-screen flex-col antialiased selection:bg-forest selection:text-white">
        <ContactSourceTracker />
        <Header lang={lang} nav={dictionaries[lang].nav} />
        <main className="flex-1">{children}</main>
        <Footer lang={lang} />
      </body>
    </html>
  );
}
