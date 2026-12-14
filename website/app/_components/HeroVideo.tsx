"use client";

import { Pause, Play } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import AppShot from "./AppShot";

const BUTTON = {
  vi: { play: "Phát video", pause: "Tạm dừng video" },
  en: { play: "Play video", pause: "Pause video" },
} as const;

/**
 * Autoplaying, muted, looping intro (MP4 in public/video, one file per language; the motion-graphics source lives outside the app).
 * - preload="none" + play() from an effect, so visitors who prefer reduced motion never
 *   download it: they get a still screenshot instead.
 * - The play/pause button satisfies WCAG 2.2.2 (auto-playing content that lasts over 5s).
 */
export default function HeroVideo({ label }: { label: string }) {
  const lang = useParams<{ lang?: string }>().lang === "en" ? "en" : "vi";
  const src = `/video/hero-intro.${lang}`;
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  // The poster is the LCP element, so fetch it early.
  preload(`${src}-poster.webp`, { as: "image", fetchPriority: "high" });

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.preload = "auto";
    // Autoplay can still be refused (e.g. data saver): the poster stays and the button offers play.
    video.play().catch(() => {});
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl bg-forest shadow-[0_24px_60px_-24px_rgba(6,24,17,0.55)] ring-1 ring-ink/10 motion-reduce:hidden sm:rounded-3xl">
        <video
          ref={ref}
          className="block aspect-video w-full"
          width={1920}
          height={1080}
          poster={`${src}-poster.webp`}
          muted
          loop
          playsInline
          preload="none"
          aria-label={label}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        >
          <source src={`${src}.mp4`} type="video/mp4" />
        </video>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? BUTTON[lang].pause : BUTTON[lang].play}
          className="absolute right-3 bottom-3 inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm hover:bg-black/65 sm:right-4 sm:bottom-4"
        >
          {playing ? <Pause className="size-[18px]" /> : <Play className="size-[18px]" />}
        </button>
      </div>
      {/* Still image for visitors who prefer reduced motion */}
      <div className="hidden motion-reduce:block">
        <AppShot name="upload-progress" alt={label} priority />
      </div>
    </>
  );
}
