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
    return {
      ...dictionaries[lang].meta[page],
      alternates: {
        canonical: localizePath(path, lang),
        languages: { vi: path, en: localizePath(path, "en") },
      },
    };
  };
