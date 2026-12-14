"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { localizePath, stripLanguage, type Language } from "@/app/_i18n/config";
import type { Dictionary } from "@/app/_i18n/dictionaries";
import LanguageSelect from "./LanguageSelect";

export default function Header({ lang, nav }: { lang: Language; nav: Dictionary["nav"] }) {
  const current = stripLanguage(usePathname());
  const [open, setOpen] = useState(false);
  const links = [
    { name: nav.home, path: "/" },
    { name: nav.features, path: "/features" },
    { name: nav.faq, path: "/faq" },
    { name: nav.download, path: "/download" },
  ];

  const renderLinks = (className: string) =>
    links.map(({ name, path }) => (
      <Link
        key={path}
        href={localizePath(path, lang)}
        aria-current={current === path ? "page" : undefined}
        onClick={() => setOpen(false)}
        className={`${className} ${current === path ? "font-semibold text-pine" : "text-ink/70 hover:text-ink"}`}
      >
        {name}
      </Link>
    ));

  return (
    <header className="sticky top-0 z-50 border-b border-ink/[0.07] bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href={localizePath("/", lang)} className="shrink-0 transition-opacity hover:opacity-80">
          <Image
            src="/branding/tforart-fileforge-logo.svg"
            alt="Tforart FileForge"
            width={160}
            height={35}
            className="h-6 w-auto object-contain sm:h-7"
            priority
          />
        </Link>

        <div className="flex items-center gap-2 md:gap-8">
          <nav className="hidden items-center gap-8 text-sm font-medium md:flex">{renderLinks("py-2")}</nav>
          <LanguageSelect lang={lang} label={nav.language} />
          <button
            type="button"
            className="flex size-11 cursor-pointer items-center justify-center rounded-lg hover:bg-ink/5 md:hidden"
            aria-label={open ? nav.closeMenu : nav.openMenu}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && <nav className="border-t border-ink/10 px-4 py-2 text-sm md:hidden">{renderLinks("block py-3")}</nav>}
    </header>
  );
}
