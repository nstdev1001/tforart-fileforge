"use client";

import { Globe2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import {
  LANGUAGE_COOKIE,
  LANGUAGE_COOKIE_MAX_AGE,
  localizePath,
  stripLanguage,
  type Language,
} from "@/app/_i18n/config";

export default function LanguageSelect({ lang, label }: { lang: Language; label: string }) {
  const router = useRouter();
  const pathname = usePathname();

  /** Opens the same page in another language and remembers the choice. */
  const change = (next: Language) => {
    document.cookie = `${LANGUAGE_COOKIE}=${next}; path=/; max-age=${LANGUAGE_COOKIE_MAX_AGE}; samesite=lax`;
    const { search, hash } = window.location;
    router.push(`${localizePath(stripLanguage(pathname), next)}${search}${hash}`, {
      scroll: false,
    });
  };

  return (
    <label className="relative flex items-center">
      <span className="sr-only">{label}</span>
      <Globe2 className="pointer-events-none absolute left-2.5 size-4 text-ink/50" aria-hidden />
      <select
        value={lang}
        onChange={(event) => change(event.target.value as Language)}
        className="h-10 cursor-pointer appearance-none rounded-lg border border-ink/15 bg-white pr-3 pl-8 text-sm font-medium hover:border-ink/40"
      >
        <option value="vi">VI</option>
        <option value="en">EN</option>
      </select>
    </label>
  );
}
