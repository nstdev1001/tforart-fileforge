import appIcon from "@/assets/tforart-fileforge-icon.svg";
import fileForgeLogo from "@/assets/tforart-fileforge-logo.svg";
import { cn } from "@/lib/utils";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex h-9 items-center gap-2.5 overflow-hidden">
      <img
        alt="Tforart FileForge"
        className="size-8 shrink-0 rounded-xl object-contain"
        src={appIcon}
      />
      <img
        alt=""
        aria-hidden={compact}
        className={cn(
          "block h-5 w-auto max-w-36 shrink-0 object-contain transition-opacity duration-200 dark:invert",
          compact ? "pointer-events-none opacity-0" : "opacity-100",
        )}
        src={fileForgeLogo}
      />
    </div>
  );
}
