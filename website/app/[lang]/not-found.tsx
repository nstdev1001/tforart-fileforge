"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { localizePath, type Language } from "../_i18n/config";
import { dictionaries } from "../_i18n/dictionaries";

export default function NotFound() {
  const lang: Language = usePathname().startsWith("/en") ? "en" : "vi";
  const t = dictionaries[lang].notFound;

  return (
    <div className="px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">{t.title}</h1>
      <Link href={localizePath("/", lang)} className="mt-6 inline-block font-semibold text-pine underline">
        {t.home}
      </Link>
    </div>
  );
}
