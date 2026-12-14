"use client";

import { Archive, Check, CloudUpload, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/app/_i18n/dictionaries";

const COMPRESS_MS = 2400;
const UPLOAD_MS = 4200;
const HOLD_MS = 4000;
const DONE = COMPRESS_MS + UPLOAD_MS;
const TOTAL_GB = 2.4;

/** Simulated app task: compresses, uploads, then starts over while it is on screen. */
export default function TaskDemo({ t, lang }: { t: Dictionary["home"]["demo"]; lang: string }) {
  const card = useRef<HTMLDivElement>(null);
  // Starts finished so the card still makes sense without JavaScript or motion.
  const [elapsed, setElapsed] = useState(DONE);

  useEffect(() => {
    if (!card.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame);
        if (!entry.isIntersecting) return;
        const start = performance.now();
        const tick = (now: number) => {
          setElapsed(Math.min(Math.max(now - start, 0) % (DONE + HOLD_MS), DONE));
          frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(card.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const compress = Math.min(elapsed / COMPRESS_MS, 1);
  const upload = Math.max(elapsed - COMPRESS_MS, 0) / UPLOAD_MS;
  const done = upload >= 1;
  const status = done ? t.done : compress < 1 ? t.compressing : t.uploading;
  const gigabytes = (value: number) =>
    value.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <div
      ref={card}
      role="img"
      aria-label={t.alt}
      className="rounded-2xl border border-ink/10 bg-white p-5 shadow-[0_24px_50px_-24px_rgba(14,42,32,0.45)] sm:p-9"
    >
      <div className="flex items-center gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-pine/10 text-pine">
          <CloudUpload className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">Tforart.zip</p>
          <p className="text-sm text-ink/60">{status}</p>
        </div>
        <span
          className={`flex shrink-0 items-center gap-2 rounded-lg border border-ink/15 px-3 py-2 text-sm font-medium transition duration-500 ${
            done ? "opacity-100" : "translate-y-1 opacity-0"
          }`}
        >
          <Copy className="size-4" />
          <span className="hidden sm:inline">{t.copyLink}</span>
        </span>
      </div>

      <div className="mt-7 grid gap-5 sm:grid-cols-[1fr_2fr] sm:gap-4">
        <Step icon={<Archive className="size-4" />} label={t.compress} value={compress} bar="bg-pine" />
        <Step
          icon={<CloudUpload className="size-4" />}
          label={t.upload}
          detail={`${gigabytes(upload * TOTAL_GB)} / ${gigabytes(TOTAL_GB)} GB`}
          value={upload}
          bar="bg-[#155dfc]"
        />
      </div>
    </div>
  );
}

function Step({ icon, label, detail, value, bar }: {
  icon: React.ReactNode;
  label: string;
  detail?: string;
  value: number;
  bar: string;
}) {
  return (
    <div>
      <div className="flex h-5 items-center gap-2 text-sm whitespace-nowrap">
        <span className="text-ink/50">{icon}</span>
        <span className="font-medium">{label}</span>
        {detail && <span className="text-ink/55 tabular-nums">{detail}</span>}
        <span className="ml-auto text-ink/70 tabular-nums">
          {value >= 1 ? <Check className="size-4 text-jade" /> : `${Math.floor(value * 100)}%`}
        </span>
      </div>
      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-ink/10">
        <div
          className={`h-full rounded-full ${bar}`}
          style={{ transform: `translateX(${(value - 1) * 100}%)` }}
        />
      </div>
    </div>
  );
}
