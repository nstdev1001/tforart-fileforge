import Image from "next/image";

/** A cropped capture of the app window (public/screenshots, 1242×812). */
export default function AppShot({
  name,
  alt,
  priority,
  className = "",
}: {
  name: string;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={`/screenshots/${name}.webp`}
      alt={alt}
      width={1242}
      height={812}
      priority={priority}
      sizes="(max-width: 1240px) 100vw, 1100px"
      className={`h-auto w-full drop-shadow-[0_18px_32px_rgba(6,24,17,0.22)] ${className}`}
    />
  );
}
