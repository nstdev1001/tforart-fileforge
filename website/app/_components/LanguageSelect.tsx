"use client";

import { Check, ChevronDown, Globe2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  LANGUAGE_COOKIE,
  LANGUAGE_COOKIE_MAX_AGE,
  languages,
  localizePath,
  stripLanguage,
  type Language,
} from "@/app/_i18n/config";

const NAMES: Record<Language, string> = { vi: "Tiếng Việt", en: "English" };

export default function LanguageSelect({ lang, label }: { lang: Language; label: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  /** Opens the same page in another language and remembers the choice. */
  const change = (next: Language) => {
    setOpen(false);
    trigger.current?.focus();
    if (next === lang) return;
    document.cookie = `${LANGUAGE_COOKIE}=${next}; path=/; max-age=${LANGUAGE_COOKIE_MAX_AGE}; samesite=lax`;
    const { search, hash } = window.location;
    router.push(`${localizePath(stripLanguage(pathname), next)}${search}${hash}`, {
      scroll: false,
    });
  };

  return (
    <div
      ref={root}
      className="relative"
      onBlur={(event) => {
        // Tabbing past the last option closes the menu.
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="language-menu"
        onClick={() => setOpen(!open)}
        className={`flex h-10 cursor-pointer items-center gap-2 rounded-lg border bg-white px-2.5 text-sm font-medium transition-colors hover:border-ink/40 ${
          open ? "border-jade" : "border-ink/15"
        }`}
      >
        <Globe2 className="size-4 text-ink/50" aria-hidden />
        <span className="sr-only">{label}: </span>
        {lang.toUpperCase()}
        <ChevronDown
          className={`size-3.5 text-ink/50 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      <ul
        id="language-menu"
        className={`absolute top-full right-0 mt-2 w-44 origin-top-right rounded-xl border border-ink/10 bg-white p-1.5 shadow-[0_20px_40px_-16px_rgba(14,42,32,0.35)] transition-[opacity,scale,visibility] duration-150 motion-reduce:transition-none ${
          open ? "visible scale-100 opacity-100" : "invisible scale-95 opacity-0"
        }`}
      >
        {languages.map((code) => (
          <li key={code}>
            <button
              type="button"
              lang={code}
              aria-current={code === lang || undefined}
              onClick={() => change(code)}
              className={`flex h-10 w-full cursor-pointer items-center justify-between rounded-lg px-3 text-sm transition-colors ${
                code === lang ? "bg-jade/10 font-semibold text-pine" : "text-ink/75 hover:bg-ink/5 hover:text-ink"
              }`}
            >
              {NAMES[code]}
              {code === lang && <Check className="size-4 text-jade" aria-hidden />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
