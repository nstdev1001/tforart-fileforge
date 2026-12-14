import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import HeroVideo from "../_components/HeroVideo";
import { localizePath } from "../_i18n/config";
import { dictionaries } from "../_i18n/dictionaries";
import { pageMetadata, resolveLang, type LangProps } from "../_i18n/server";

export const generateMetadata = pageMetadata("home", "/");

export default async function HomePage({ params }: LangProps) {
  const lang = await resolveLang(params);
  const { home: t, features } = dictionaries[lang];
  const [first, ...others] = t.highlights;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-24 sm:px-6 sm:pt-8 lg:px-8 lg:pb-32">
      <HeroVideo label={t.videoLabel} />

      <div className="grid gap-8 pt-14 md:pt-20 lg:grid-cols-12 lg:items-end">
        <h1 className="display text-[2.6rem] sm:text-6xl lg:col-span-8 lg:text-7xl">{t.title}</h1>
        <div className="lg:col-span-4">
          <p className="text-lg leading-relaxed text-pretty text-ink/70">{t.subtitle}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Link href={localizePath("/download", lang)} className="btn btn-primary">
              <Download className="size-5" />
              {t.download}
            </Link>
            <Link href={localizePath("/features", lang)} className="btn btn-secondary">
              {t.more}
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-20 grid gap-5 md:mt-28 md:grid-cols-2">
        <div className="liquid-glass overflow-hidden rounded-3xl p-6 sm:p-10 md:col-span-2">
          <div className="max-w-xl">
            <h2 className="display text-3xl sm:text-5xl">{first[0]}</h2>
            <p className="mt-3 text-lg text-ink/70">{first[1]}</p>
          </div>
          {/* On phones the card keeps a readable size and runs off the right edge */}
          <Image
            src="/screenshots/task-card.webp"
            alt={t.cardAlt}
            width={950}
            height={151}
            className="mt-8 h-auto w-[640px] max-w-none rounded-2xl shadow-[0_20px_40px_-20px_rgba(14,42,32,0.4)] sm:w-full sm:max-w-full"
          />
        </div>
        {others.map(([title, text]) => (
          <div key={title} className="liquid-glass rounded-3xl p-6 sm:p-10">
            <h2 className="display text-3xl sm:text-4xl">{title}</h2>
            <p className="mt-3 text-lg leading-relaxed text-ink/70">{text}</p>
          </div>
        ))}
      </div>

      <section className="mt-24 md:mt-32">
        <h2 className="text-lg font-medium text-ink/60">{t.jobsTitle}</h2>
        <ul className="mt-5 border-t border-ink/15">
          {features.items.map((item) => (
            <li key={item.id} className="border-b border-ink/15">
              <Link
                href={`${localizePath("/features", lang)}#${item.id}`}
                className="group grid items-center gap-2 py-6 transition-colors hover:text-jade md:grid-cols-12 md:gap-8 md:py-8"
              >
                <span className="display text-3xl sm:text-5xl md:col-span-7">{item.title}</span>
                <span className="leading-relaxed text-ink/65 md:col-span-4">{item.text}</span>
                <ArrowUpRight className="hidden size-8 justify-self-end text-ink/30 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-jade md:block" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
