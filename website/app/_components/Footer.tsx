import { ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { localizePath, type Language } from "@/app/_i18n/config";
import { dictionaries } from "@/app/_i18n/dictionaries";
import { CONTACT_LINKS } from "@/app/_lib/contact";
import { REPO_URL } from "@/app/_lib/site";

/** Same layout as the Tforart Review footer. */
export default function Footer({ lang }: { lang: Language }) {
  const { footer: t, nav } = dictionaries[lang];
  const pages = [
    { name: nav.features, path: "/features" },
    { name: nav.faq, path: "/faq" },
    { name: nav.download, path: "/download" },
  ];
  const external = [
    { name: t.source, href: REPO_URL },
    { name: "Tforart Production", href: "https://tforart.vn" },
  ];

  return (
    <footer className="border-t border-black/[0.08] bg-white/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
          <div className="flex flex-col items-center gap-3 text-center md:items-start md:text-left">
            <Link href={localizePath("/", lang)} className="transition-opacity hover:opacity-80">
              <Image
                src="/branding/tforart-fileforge-logo.svg"
                alt="Tforart FileForge"
                width={160}
                height={35}
                className="h-7 w-auto object-contain"
              />
            </Link>
            <p className="max-w-64 text-xs leading-relaxed text-gray-500">{t.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-gray-600">
            {pages.map(({ name, path }) => (
              <Link key={path} href={localizePath(path, lang)} className="transition-colors hover:text-black">
                {name}
              </Link>
            ))}
            {external.map(({ name, href }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-black"
              >
                {name}
                <ExternalLink className="size-2.5 text-gray-400" aria-hidden />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-10 border-t border-gray-100 pt-6 text-xs text-gray-500 md:flex-row md:gap-6">
          <div className="order-2 shrink-0 text-center md:order-1 md:text-left">
            <p>© 2026 Tforart FileForge. All rights reserved.</p>
            <p className="mt-0.5">Made by Nguyen Son Tung</p>
          </div>
          <div className="order-1 flex flex-wrap items-center justify-center gap-6 md:order-2 md:justify-end">
            <Link href={localizePath("/privacy", lang)} className="transition-colors hover:text-gray-900">
              {t.privacy}
            </Link>
            <Link href={localizePath("/terms", lang)} className="transition-colors hover:text-gray-900">
              {t.terms}
            </Link>
            {CONTACT_LINKS.map(({ kind, url }) => (
              <a
                key={kind}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-gray-900"
              >
                {t.contact[kind]}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
