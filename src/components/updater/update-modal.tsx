import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  Loader2,
  RotateCw,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useI18n } from "@/lib/i18n";
import { formatBytes } from "@/lib/utils";
import { useUpdaterStore } from "@/store/updater-store";

export function UpdateModal() {
  const { t } = useI18n();
  const modalOpen = useUpdaterStore((state) => state.modalOpen);
  const setModalOpen = useUpdaterStore((state) => state.setModalOpen);
  const status = useUpdaterStore((state) => state.status);
  const currentAppVersion = useUpdaterStore((state) => state.currentAppVersion);
  const updateInfo = useUpdaterStore((state) => state.updateInfo);
  const downloadProgress = useUpdaterStore((state) => state.downloadProgress);
  const downloadedBytes = useUpdaterStore((state) => state.downloadedBytes);
  const totalBytes = useUpdaterStore((state) => state.totalBytes);
  const errorMessage = useUpdaterStore((state) => state.errorMessage);
  const downloadAndInstallUpdate = useUpdaterStore(
    (state) => state.downloadAndInstallUpdate,
  );
  const restartApp = useUpdaterStore((state) => state.restartApp);
  const resetError = useUpdaterStore((state) => state.resetError);

  const dialogRef = useRef<HTMLDivElement>(null);
  const isDownloading = status === "downloading";

  useEffect(() => {
    if (!modalOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isDownloading) {
        setModalOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [modalOpen, isDownloading, setModalOpen]);

  if (!modalOpen || typeof document === "undefined" || !updateInfo) {
    return null;
  }

  const newVersion = updateInfo.version.startsWith("v")
    ? updateInfo.version
    : `v${updateInfo.version}`;
  const currentVersion = currentAppVersion.startsWith("v")
    ? currentAppVersion
    : `v${currentAppVersion}`;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDownloading) {
          setModalOpen(false);
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="update-dialog-title"
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-border/80 bg-card p-6 text-card-foreground shadow-2xl animate-in zoom-in-95 duration-200"
      >
        {/* Close Button */}
        {!isDownloading && (
          <button
            type="button"
            onClick={() => setModalOpen(false)}
            aria-label={t.common.close}
            className="absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}

        {/* Header with Icon and Title */}
        <div className="flex items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-brand/20 bg-brand/10 text-brand shadow-inner">
            <Sparkles className="size-6 animate-pulse" />
          </div>

          <div className="min-w-0 flex-1 pr-6">
            <div className="flex items-center gap-2">
              <h2
                id="update-dialog-title"
                className="text-base font-semibold tracking-tight text-foreground"
              >
                {t.updater.modalTitle}
              </h2>
              <Badge variant="default" className="text-[10px]">
                {t.updater.modalNewBadge}
              </Badge>
            </div>

            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="font-mono">{currentVersion}</span>
              <ArrowRight className="size-3 text-muted-foreground/60" />
              <span className="font-mono font-semibold text-brand">{newVersion}</span>
              {updateInfo.date && (
                <span className="ml-2 text-[11px] text-muted-foreground/80">
                  • {new Date(updateInfo.date).toLocaleDateString(t.locale)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Changelog / Release Notes */}
        <div className="mt-5 space-y-2">
          <p className="text-xs font-semibold text-foreground">
            {t.updater.releaseNotesLabel}
          </p>
          <div className="max-h-48 overflow-y-auto rounded-xl border border-border/70 bg-muted/40 p-3.5 text-xs leading-relaxed text-muted-foreground">
            <div className="select-text whitespace-pre-line">
              {updateInfo.body || t.updater.releaseNotesFallback}
            </div>
          </div>
        </div>

        {/* Progress or Download Status */}
        {isDownloading && (
          <div className="mt-5 space-y-2.5 rounded-xl border border-brand/20 bg-brand/[0.06] p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 font-medium text-foreground">
                <Loader2 className="size-3.5 animate-spin text-brand" />
                {t.updater.downloadingPackage}
              </span>
              <span className="font-mono font-semibold text-brand">
                {downloadProgress}%
              </span>
            </div>

            <Progress value={downloadProgress} className="h-2" />

            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span>{formatBytes(downloadedBytes)}</span>
              {totalBytes > 0 && <span>{formatBytes(totalBytes)}</span>}
            </div>
          </div>
        )}

        {/* Downloaded / Ready to Restart */}
        {status === "downloaded" && (
          <div className="mt-5 flex items-center gap-3 rounded-xl border border-brand/25 bg-brand/10 p-4 text-brand">
            <CheckCircle2 className="size-5 shrink-0 text-brand" />
            <div className="text-xs">
              <p className="font-semibold">{t.updater.downloadedTitle}</p>
              <p className="mt-0.5 text-[11px] text-foreground/80">
                {t.updater.downloadedSubtitle}
              </p>
            </div>
          </div>
        )}

        {/* Error message */}
        {status === "error" && errorMessage && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-foreground/25 bg-foreground/[0.06] p-3.5 text-foreground">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-foreground" />
            <div className="flex-1 text-xs">
              <p className="font-semibold">{t.updater.updateFailedTitle}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                {errorMessage}
              </p>
            </div>
          </div>
        )}

        {/* Actions Footer */}
        <div className="mt-6 flex items-center justify-end gap-2.5">
          {status === "downloaded" ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setModalOpen(false)}
              >
                {t.updater.restartLater}
              </Button>
              <Button
                type="button"
                size="sm"
                className="gap-1.5"
                onClick={() => restartApp()}
              >
                <RotateCw className="size-3.5" />
                {t.updater.restartNow}
              </Button>
            </>
          ) : isDownloading ? (
            <Button type="button" size="sm" disabled className="gap-2">
              <Loader2 className="size-3.5 animate-spin" />
              {t.updater.downloadingButton}
            </Button>
          ) : status === "error" ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  resetError();
                  setModalOpen(false);
                }}
              >
                {t.common.close}
              </Button>
              <Button
                type="button"
                size="sm"
                className="gap-1.5"
                onClick={() => downloadAndInstallUpdate()}
              >
                <RotateCw className="size-3.5" />
                {t.common.retry}
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setModalOpen(false)}
              >
                {t.updater.later}
              </Button>
              <Button
                type="button"
                size="sm"
                className="gap-1.5 shadow-sm"
                onClick={() => downloadAndInstallUpdate()}
              >
                <Download className="size-3.5" />
                {t.updater.updateNow}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
