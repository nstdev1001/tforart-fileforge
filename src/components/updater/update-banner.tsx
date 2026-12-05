import { Sparkles, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { useUpdaterStore } from "@/store/updater-store";

export function UpdateBanner() {
  const { t } = useI18n();
  const status = useUpdaterStore((state) => state.status);
  const updateInfo = useUpdaterStore((state) => state.updateInfo);
  const modalOpen = useUpdaterStore((state) => state.modalOpen);
  const bannerDismissed = useUpdaterStore((state) => state.bannerDismissed);
  const setModalOpen = useUpdaterStore((state) => state.setModalOpen);
  const setBannerDismissed = useUpdaterStore((state) => state.setBannerDismissed);

  if (
    modalOpen ||
    bannerDismissed ||
    status !== "available" ||
    !updateInfo
  ) {
    return null;
  }

  const newVersion = updateInfo.version.startsWith("v")
    ? updateInfo.version
    : `v${updateInfo.version}`;

  return (
    <aside
      aria-label={t.updater.bannerAria}
      className="fixed bottom-5 right-5 z-[90] flex max-w-sm items-center gap-3 rounded-2xl border border-brand/25 bg-card/95 p-3.5 pl-4 text-card-foreground shadow-xl backdrop-blur-md animate-in slide-in-from-bottom-4 duration-300"
    >
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-brand/20 bg-brand/10 text-brand">
        <Sparkles className="size-4.5" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-foreground">
          {t.updater.bannerTitle(newVersion)}
        </p>
        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
          {t.updater.bannerSubtitle}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <Button
          type="button"
          size="sm"
          className="h-8 px-3 text-xs font-medium"
          onClick={() => setModalOpen(true)}
        >
          {t.updater.viewDetails}
        </Button>
        <button
          type="button"
          aria-label={t.updater.dismissBannerAria}
          onClick={() => setBannerDismissed(true)}
          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      </div>
    </aside>
  );
}
