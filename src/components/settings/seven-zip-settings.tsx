import { Archive, CheckCircle2, LoaderCircle, Wrench } from "lucide-react";
import { useEffect, useState } from "react";

import { SevenZipSetupDialog } from "@/components/settings/seven-zip-setup-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n";
import { toErrorMessage, unavailableSevenZipStatus } from "@/lib/seven-zip";
import { getSevenZipStatus, type SevenZipStatus } from "@/lib/tauri";

export function SevenZipSettings() {
  const { t } = useI18n();
  const [status, setStatus] = useState<SevenZipStatus | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [checkIssue, setCheckIssue] = useState<string | null>(null);
  const [configured, setConfigured] = useState(false);

  useEffect(() => {
    let disposed = false;
    getSevenZipStatus()
      .then((result) => {
        if (disposed) return;
        setStatus(result);
        if (!result.available) setDialogOpen(true);
      })
      .catch((error) => {
        if (disposed) return;
        setStatus(unavailableSevenZipStatus);
        setCheckIssue(toErrorMessage(error));
        setDialogOpen(true);
      });
    return () => {
      disposed = true;
    };
  }, []);

  function handleReady(result: SevenZipStatus) {
    setStatus(result);
    setCheckIssue(null);
    setConfigured(true);
  }

  const isChecking = status === null;
  const isReady = status?.available === true;

  return (
    <>
      <Card>
        <CardHeader className="flex-row items-start justify-between gap-3 border-b border-border/70">
          <div className="flex items-start gap-3">
            <Archive className="mt-0.5 size-5 text-brand" />
            <div>
              <CardTitle>{t.sevenZipSettings.title}</CardTitle>
              <CardDescription>{t.sevenZipSettings.description}</CardDescription>
            </div>
          </div>
          <Badge variant={isReady ? "success" : "neutral"}>
            {isChecking ? <LoaderCircle className="mr-1 size-3 animate-spin" /> : null}
            {isReady ? <CheckCircle2 className="mr-1 size-3" /> : null}
            {isChecking
              ? t.sevenZipSettings.checking
              : isReady
                ? t.sevenZipSettings.ready
                : t.sevenZipSettings.notDetected}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-3 pt-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-medium">
                {isChecking
                  ? t.sevenZipSettings.scanning
                  : isReady
                    ? status.version ?? t.sevenZipSettings.detectedFallback
                    : t.sevenZipSettings.required}
              </p>
              <p className="mt-1 break-all text-[11px] text-muted-foreground">
                {status?.path ?? t.sevenZipSettings.pathFallback}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDialogOpen(true)}
              disabled={isChecking}
            >
              <Wrench className="size-4" />
              {isReady ? t.sevenZipSettings.changePath : t.sevenZipSettings.setup}
            </Button>
          </div>
          {configured ? (
            <p role="status" className="rounded-xl border border-brand/25 bg-brand/10 px-3.5 py-2 text-[11px] text-brand">
              {t.sevenZipSettings.savedNotice}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <SevenZipSetupDialog
        open={dialogOpen}
        currentPath={status?.path}
        issue={checkIssue}
        onClose={() => setDialogOpen(false)}
        onReady={handleReady}
      />
    </>
  );
}
