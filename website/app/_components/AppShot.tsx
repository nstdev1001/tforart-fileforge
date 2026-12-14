import Image from "next/image";

/** A cropped capture of the app window (public/screenshots, 1242×812). */
export default function AppShot({ name, alt, priority }: { name: string; alt: string; priority?: boolean }) {
  return (
    <Image
      src={`/screenshots/${name}.webp`}
      alt={alt}
      width={1242}
      height={812}
      priority={priority}
      sizes="(max-width: 1120px) 100vw, 720px"
      className="h-auto w-full drop-shadow-[0_8px_18px_rgba(15,23,19,0.14)]"
    />
  );
}
