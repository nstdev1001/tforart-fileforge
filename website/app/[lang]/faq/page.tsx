import { ChevronDown } from "lucide-react";
import { dictionaries } from "../../_i18n/dictionaries";
import { pageMetadata, resolveLang, type LangProps } from "../../_i18n/server";
import { CONTACT_URL } from "../../_lib/contact";

export const generateMetadata = pageMetadata("faq", "/faq");

export default async function FaqPage({ params }: LangProps) {
  const t = dictionaries[await resolveLang(params)].faq;

  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-14 pb-24 sm:px-6 md:pt-24 lg:grid-cols-12 lg:px-8 lg:pb-32">
      <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
        <h1 className="display text-[2.6rem] sm:text-6xl">{t.title}</h1>
        <p className="mt-6 text-lg text-ink/70">
          {t.contactPrompt}{" "}
          <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-pine underline">
            contact.tforart.vn
          </a>
        </p>
      </div>
      <div className="liquid-glass divide-y divide-ink/10 self-start rounded-3xl px-5 sm:px-8 lg:col-span-7">
        {t.items.map(([question, answer], index) => (
          <details key={question} open={index === 0} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-6 text-lg font-bold tracking-tight [&::-webkit-details-marker]:hidden">
              {question}
              <ChevronDown className="size-5 shrink-0 text-pine group-open:rotate-180" />
            </summary>
            <p className="pb-6 leading-relaxed text-ink/70">{answer}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
