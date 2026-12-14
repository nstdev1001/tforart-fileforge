import { Download } from "lucide-react";
import { dictionaries } from "../../_i18n/dictionaries";
import { pageMetadata, resolveLang, type LangProps } from "../../_i18n/server";
import { getLatestInstaller, RELEASES_URL, REPO_URL } from "../../_lib/site";

export const generateMetadata = pageMetadata("download", "/download");

export default async function DownloadPage({ params }: LangProps) {
  const t = dictionaries[await resolveLang(params)].download;
  const installer = await getLatestInstaller();

  return (
    <div className="mx-auto max-w-7xl px-4 pt-14 pb-24 sm:px-6 md:pt-24 lg:px-8 lg:pb-32">
      <h1 className="display max-w-4xl text-[2.6rem] sm:text-6xl lg:text-7xl">{t.title}</h1>
      <p className="mt-6 text-lg text-ink/70 sm:text-xl">{t.subtitle}</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <a href={installer.url} className="btn btn-primary text-lg">
          <Download className="size-5" />
          {t.button}
        </a>
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="btn btn-secondary text-lg">
          <svg viewBox="0 0 16 16" fill="currentColor" className="size-5" aria-hidden="true">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
          </svg>
          {t.source}
        </a>
      </div>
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
