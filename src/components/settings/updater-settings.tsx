import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  RefreshCw,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n";
import { useUpdaterStore } from "@/store/updater-store";

export function UpdaterSettings() {
  const { t } = useI18n();
  const status = useUpdaterStore((state) => state.status);
  const currentAppVersion = useUpdaterStore((state) => state.currentAppVersion);
  const updateInfo = useUpdaterStore((state) => state.updateInfo);
  const lastCheckedAt = useUpdaterStore((state) => state.lastCheckedAt);
  const errorMessage = useUpdaterStore((state) => state.errorMessage);
  const checkForUpdates = useUpdaterStore((state) => state.checkForUpdates);
  const setModalOpen = useUpdaterStore((state) => state.setModalOpen);

  const isChecking = status === "checking";
  const hasUpdate = status === "available" && Boolean(updateInfo);
  const currentVersionStr = currentAppVersion.startsWith("v")
    ? currentAppVersion
    : `v${currentAppVersion}`;

  return (
    <Card>
      <CardHeader className="flex-row items-start gap-3 border-b border-border/70">
        <Sparkles className="mt-0.5 size-5 text-brand" />
        <div className="flex-1">
          <CardTitle>{t.updater.settingsTitle}</CardTitle>
          <CardDescription>
            {t.updater.settingsDescription}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-5">
        <div className="flex flex-col gap-4 rounded-xl border border-border/70 bg-card/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-foreground">
                {t.updater.currentVersion}
              </span>
              <span className="font-mono text-xs font-bold text-brand">
                {currentVersionStr}
              </span>
              {hasUpdate && updateInfo ? (
                <Badge
                  variant="default"
                  className="text-[10px]"
                >
                  {t.updater.newVersionBadge(updateInfo.version)}
                </Badge>
              ) : status === "up-to-date" ? (
                <Badge
                  variant="success"
                  className="text-[10px]"
                >
                  {t.updater.upToDateBadge}
                </Badge>
              ) : null}
            </div>

            <div className="text-[11px] text-muted-foreground">
              {isChecking ? (
                <span className="flex items-center gap-1.5 text-brand">
                  <Loader2 className="size-3 animate-spin" />
                  {t.updater.checking}
                </span>
              ) : hasUpdate && updateInfo ? (
                <span className="font-medium text-brand">
                  {t.updater.readyToInstall(updateInfo.version)}
                </span>
              ) : status === "up-to-date" ? (
                <span className="flex items-center gap-1 text-brand">
                  <CheckCircle2 className="size-3" />
                  {t.updater.upToDateMessage}
                </span>
              ) : status === "error" ? (
                <span className="flex items-center gap-1 font-medium text-foreground">
                  <AlertCircle className="size-3" />
                  {errorMessage || t.updater.errorFallback}
                </span>
              ) : (
                <span>
                  {t.updater.idleHint}
                </span>
              )}
            </div>

            {lastCheckedAt && (
              <p className="text-[10px] text-muted-foreground/70">
                {t.updater.lastChecked(
                  lastCheckedAt.toLocaleTimeString(t.locale),
                  lastCheckedAt.toLocaleDateString(t.locale),
                )}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            {hasUpdate && (
              <Button
                type="button"
                size="sm"
                onClick={() => setModalOpen(true)}
                className="gap-1.5 shadow-sm"
              >
                <Download className="size-3.5" />
                {t.updater.viewUpdate}
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isChecking}
              onClick={() => checkForUpdates(true)}
              className="gap-1.5"
            >
              <RefreshCw
                className={`size-3.5 ${isChecking ? "animate-spin text-brand" : ""}`}
              />
              {isChecking ? t.updater.checkingButton : t.updater.checkForUpdates}
            </Button>
          </div>
        </div>

        <div className="rounded-xl border border-border/50 bg-muted/30 p-3.5 text-[11px] leading-relaxed text-muted-foreground">
          <p className="mb-0.5 font-semibold text-foreground/80">
            {t.updater.safetyTitle}
          </p>
          <ul className="list-disc space-y-0.5 pl-4 text-muted-foreground">
            {t.updater.safetyRules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
