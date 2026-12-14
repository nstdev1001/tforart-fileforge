import LegalPage from "../../_legal/LegalPage";
import { privacyEn } from "../../_legal/privacy.en";
import { privacyVi } from "../../_legal/privacy.vi";
import { dictionaries } from "../../_i18n/dictionaries";
import { pageMetadata, resolveLang, type LangProps } from "../../_i18n/server";

export const generateMetadata = pageMetadata("privacy", "/privacy");

export default async function PrivacyPage({ params }: LangProps) {
  const lang = await resolveLang(params);
  return <LegalPage document={lang === "en" ? privacyEn : privacyVi} dates={dictionaries[lang].legal} />;
}
