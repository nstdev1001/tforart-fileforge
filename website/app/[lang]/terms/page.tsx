import LegalPage from "../../_legal/LegalPage";
import { termsEn } from "../../_legal/terms.en";
import { termsVi } from "../../_legal/terms.vi";
import { dictionaries } from "../../_i18n/dictionaries";
import { pageMetadata, resolveLang, type LangProps } from "../../_i18n/server";

export const generateMetadata = pageMetadata("terms", "/terms");

export default async function TermsPage({ params }: LangProps) {
  const lang = await resolveLang(params);
  return <LegalPage document={lang === "en" ? termsEn : termsVi} dates={dictionaries[lang].legal} />;
}
