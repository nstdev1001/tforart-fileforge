import { Download } from "lucide-react";
import Link from "next/link";
import AppShot from "../../_components/AppShot";
import { localizePath } from "../../_i18n/config";
import { dictionaries } from "../../_i18n/dictionaries";
import { pageMetadata, resolveLang, type LangProps } from "../../_i18n/server";

export const generateMetadata = pageMetadata("features", "/features");

export default async function FeaturesPage({ params }: LangProps) {
  const lang = await resolveLang(params);
  const { features: t, home, download } = dictionaries[lang];

  return (
    <div className="mx-auto max-w-7xl px-4 pt-14 pb-24 sm:px-6 md:pt-24 lg:px-8 lg:pb-32">
      <header className="max-w-5xl">
        <h1 className="display text-[2.6rem] sm:text-6xl lg:text-7xl">{t.title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink/70 sm:text-xl">{t.subtitle}</p>
        <nav className="mt-8 flex flex-wrap gap-2.5">
          {t.items.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="liquid-glass flex h-11 items-center rounded-full px-5 text-sm font-medium hover:text-jade"
            >
              {item.title}
            </a>
          ))}
        </nav>
      </header>

      {t.items.map((item, index) => (
        <section key={item.id} id={item.id} className="mt-24 md:mt-36">
          <div className="grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-10">
            <h2 className="display text-4xl sm:text-6xl lg:col-span-7">{item.title}</h2>
            <p className="text-lg leading-relaxed text-ink/70 lg:col-span-5">{item.text}</p>
          </div>

          <div className="mt-8 grid gap-5 md:mt-12 lg:grid-cols-12">
            <div
              className={`liquid-glass self-start rounded-3xl p-2 sm:p-4 lg:col-span-8 ${index % 2 ? "lg:order-2" : ""}`}
            >
              <AppShot name={item.shot} alt={item.title} priority={index === 0} />
            </div>
            <dl className="grid grid-cols-2 gap-5 lg:col-span-4 lg:grid-cols-1">
              {item.facts.map(([value, label], fact) => (
                <div
                  key={value}
                  className={`flex flex-col justify-end rounded-3xl p-5 sm:p-8 ${fact === 0 ? "bg-forest text-white" : "liquid-glass"}`}
                >
                  <dt className={`order-2 mt-2 text-sm sm:text-base ${fact === 0 ? "text-white/75" : "text-ink/65"}`}>
                    {label}
                  </dt>
                  <dd className="font-mono text-2xl font-medium tracking-tight sm:text-5xl lg:text-[2.6rem]">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <ul className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {item.points.map(([title, text]) => (
              <li key={title} className="border-t-2 border-jade/70 pt-4">
                <h3 className="text-lg font-bold tracking-tight">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink/70">{text}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="mt-24 md:mt-36">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="display text-4xl sm:text-6xl">{t.control.title}</h2>
            <p className="mt-5 text-lg leading-relaxed text-ink/70">{t.control.text}</p>
          </div>
          <ul className="grid gap-x-10 sm:grid-cols-2 lg:col-span-7">
            {t.control.points.map(([title, text]) => (
              <li key={title} className="border-t border-ink/15 py-5">
                <h3 className="text-lg font-bold tracking-tight">{title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink/70">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-16 grid gap-8 rounded-3xl bg-forest p-5 text-white sm:p-10 md:mt-24 lg:grid-cols-12 lg:items-center lg:gap-12">
        <div className="lg:col-span-5">
          <h2 className="display text-3xl sm:text-5xl">{t.settings.title}</h2>
          <dl className="mt-8">
            {t.settings.rows.map(([name, value]) => (
              <div key={name} className="flex items-baseline justify-between gap-4 border-t border-white/15 py-3.5">
                <dt className="text-[15px] text-white/75">{name}</dt>
                <dd className="text-right text-[15px] font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="lg:col-span-7">
          <AppShot name="settings-dark" alt={t.settings.title} />
        </div>
      </section>

      <section className="mt-24 flex flex-col items-center text-center md:mt-32">
        <h2 className="display text-4xl sm:text-5xl">{t.ctaTitle}</h2>
        <p className="mt-4 text-lg text-pretty text-ink/70">{download.subtitle}</p>
        <Link href={localizePath("/download", lang)} className="btn btn-primary mt-8">
          <Download className="size-5" />
          {home.download}
        </Link>
      </section>
    </div>
  );
}
