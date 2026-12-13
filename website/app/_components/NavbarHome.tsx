"use client";

import { Download, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { DOWNLOAD_URL, NAV_LINKS, REPO_URL } from "@/app/_lib/site";

const links = [
  ...NAV_LINKS,
  { name: "GitHub", href: REPO_URL },
  { name: "Tforart Production", href: "https://tforart.vn" },
];

export default function NavbarHome() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-forest text-white">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 text-lg font-semibold">
          <Image
            src="/branding/tforart-fileforge-icon-64x64.png"
            alt=""
            width={32}
            height={32}
            priority
          />
          <span>
            Tforart <span className="font-light text-white/75">FileForge</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-white/75 lg:flex">
          {links.map((link) => (
            <Link key={link.name} href={link.href} className="py-2 hover:text-white">
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={DOWNLOAD_URL}
            className="hidden h-10 items-center gap-2 rounded-lg bg-mint px-4 text-sm font-semibold text-forest hover:bg-white sm:inline-flex"
          >
            <Download className="size-4" />
            Tải cho Windows
          </Link>
          <button
            type="button"
            className="flex size-11 cursor-pointer items-center justify-center rounded-lg hover:bg-white/10 lg:hidden"
            aria-label={open ? "Đóng menu" : "Mở menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-white/10 px-4 py-2 lg:hidden">
          {[...links, { name: "Tải cho Windows", href: DOWNLOAD_URL }].map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block py-3 text-sm text-white/85 hover:text-white"
            >
              {link.name}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
