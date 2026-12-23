import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLanguage, localizePath, type Language } from "./config";
import { dictionaries, type Dictionary } from "./dictionaries";

export type LangProps = { params: Promise<{ lang: string }> };

export async function resolveLang(params: LangProps["params"]): Promise<Language> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return lang;
}

/** Title, description and hreflang alternates of one page. */
export const pageMetadata =
  (page: keyof Dictionary["meta"], path: string) =>
  async ({ params }: LangProps): Promise<Metadata> => {
    const lang = await resolveLang(params);
    const meta = dictionaries[lang].meta[page];
    const url = localizePath(path, lang);
    // The 2s frame of the hero video, cropped to 1200x630.
    const image = { url: `/og/og-image.${lang}.jpg`, width: 1200, height: 630, alt: "Tforart FileForge" };
    return {
      ...meta,
      alternates: {
        canonical: url,
        languages: { vi: path, en: localizePath(path, "en") },
      },
      openGraph: {
        ...meta,
        url,
        type: "website",
        siteName: "Tforart FileForge",
        locale: lang === "vi" ? "vi_VN" : "en_US",
        images: [image],
      },
      twitter: { ...meta, card: "summary_large_image", images: [image] },
    };
  };
