import { Check, HardDrive, Loader2, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { clearTempArchives, getTempStorageUsage } from "@/lib/tauri";
import { formatBytes } from "@/lib/utils";
import type { TempCleanupResult, TempStorageUsage } from "@/types/system";

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function StorageCleanupSettings() {
  const [usage, setUsage] = useState<TempStorageUsage | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [cleaning, setCleaning] = useState(false);
  const [result, setResult] = useState<TempCleanupResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refreshUsage = useCallback(async () => {
    try {
      setUsage(await getTempStorageUsage());
    } catch {
      // Browser preview has no native cache directory.
    }
  }, []);

  useEffect(() => {
    void refreshUsage();
  }, [refreshUsage]);

  async function cleanUp() {
    setConfirming(false);
    setCleaning(true);
    setError(null);
    setResult(null);
    try {
      setResult(await clearTempArchives());
    } catch (cleanupError) {
      setError(errorText(cleanupError));
    } finally {
      setCleaning(false);
      await refreshUsage();
    }
  }

  const isEmpty = usage !== null && usage.files === 0;

  return (
    <Card>
      <CardHeader className="flex-row items-start gap-3 border-b border-border/70">
        <HardDrive className="mt-0.5 size-5 text-primary" />
        <div>
          <CardTitle>Storage cleanup</CardTitle>
          <CardDescription>
            Delete temporary ZIP files Tforart FileForge left in its cache to free up disk space.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 pt-5">
        <div className="flex flex-col gap-4 rounded-xl border border-border/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-semibold">Temporary ZIP files</p>
            <p className="text-[11px] text-muted-foreground" aria-live="polite">
              {usage === null
                ? "Checking cache size..."
                : isEmpty
                  ? "The cache is empty."
                  : `${usage.files} file${usage.files === 1 ? "" : "s"} · ${formatBytes(usage.bytes)}`}
            </p>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Files used by running, queued or paused tasks are kept. Failed or stopped tasks will
              compress or download again from the start if you retry them.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {confirming ? (
              <>
                <Button type="button" variant="outline" size="sm" onClick={() => setConfirming(false)}>
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={cleanUp}
                >
                  <Trash2 className="size-3.5" /> Confirm delete
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={cleaning || isEmpty}
                onClick={() => {
                  setResult(null);
                  setConfirming(true);
                }}
              >
                {cleaning ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                {cleaning ? "Cleaning..." : "Clean up"}
              </Button>
            )}
          </div>
        </div>
        {result ? (
          <p role="status" className="flex items-center gap-1.5 text-[11px] text-primary">
            <Check className="size-3.5" />
            Deleted {result.filesDeleted} file{result.filesDeleted === 1 ? "" : "s"}, freed{" "}
            {formatBytes(result.bytesFreed)}
            {result.filesSkipped > 0 ? ` · ${result.filesSkipped} kept (in use or locked)` : ""}.
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="text-[11px] text-red-600 dark:text-red-300">
            {error}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
