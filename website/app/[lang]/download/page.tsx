import { Download } from "lucide-react";
import { dictionaries } from "../../_i18n/dictionaries";
import { pageMetadata, resolveLang, type LangProps } from "../../_i18n/server";
import { getLatestInstaller, RELEASES_URL } from "../../_lib/site";

export const generateMetadata = pageMetadata("download", "/download");

export default async function DownloadPage({ params }: LangProps) {
  const t = dictionaries[await resolveLang(params)].download;
  const installer = await getLatestInstaller();

  return (
    <div className="mx-auto max-w-7xl px-4 pt-14 pb-24 sm:px-6 md:pt-24 lg:px-8 lg:pb-32">
      <h1 className="display max-w-4xl text-[2.6rem] sm:text-6xl lg:text-7xl">{t.title}</h1>
      <p className="mt-6 text-lg text-ink/70 sm:text-xl">{t.subtitle}</p>
      <a
        href={installer.url}
        className="btn btn-primary mt-8 text-lg"
      >
        <Download className="size-5" />
        {t.button}
      </a>
      <p className="mt-4 text-sm text-ink/60">
        {installer.version && (
          <>
            {t.version} <span className="font-mono font-medium text-ink">{installer.version}</span>
            {" · "}
          </>
        )}
        <a href={RELEASES_URL} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">
          {t.allReleases}
        </a>
      </p>

      <div className="mt-20 md:mt-28">
        <h2 className="display text-3xl sm:text-5xl">{t.stepsTitle}</h2>
        <ol className="mt-8 grid gap-5 md:grid-cols-3">
          {t.steps.map(([title, text], index) => (
            <li key={title} className="liquid-glass rounded-3xl p-6 sm:p-8">
              <span className="font-mono text-5xl font-medium text-jade">
                {index + 1}
              </span>
              <div className="mt-8">
                <h3 className="text-xl font-bold tracking-tight">{title}</h3>
                <p className="mt-1 text-[15px] text-ink/70">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-sm text-ink/60">{t.updates}</p>
      </div>
    </div>
  );
}
