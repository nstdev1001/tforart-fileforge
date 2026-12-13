import {
  Archive,
  Check,
  CircleAlert,
  Clock3,
  Copy,
  Download,
  Ellipsis,
  Eye,
  FolderOpen,
  Images,
  LoaderCircle,
  Pause,
  Play,
  RotateCcw,
  Square,
  Trash2,
  UploadCloud,
  WifiOff,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { AlertDialog } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatEta, formatRelativeTimeLocalized, type Messages, useI18n } from "@/lib/i18n";
import { missingNamesFromLogs } from "@/lib/copy-selected";
import { isWatcherAggregateTask, isWatcherChildTask } from "@/lib/task-utils";
import {
  deleteTask as deleteTaskCommand,
  isOpenFolderError,
  listTaskLogs,
  openFolder,
  pauseTask,
  resumeTask,
  retryTask,
  stopTask,
} from "@/lib/tauri";
import { cn, formatBytes } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import type { Task, TaskStatus } from "@/types/task";

const statusAppearance: Record<
  TaskStatus,
  { badge: "neutral" | "info" | "warning" | "danger" | "success"; icon: typeof Clock3; color: string }
> = {
  queued: { badge: "neutral", icon: Clock3, color: "bg-muted-foreground/60" },
  running: { badge: "info", icon: LoaderCircle, color: "bg-brand" },
  waiting_for_network: { badge: "warning", icon: WifiOff, color: "bg-foreground/50" },
  paused: { badge: "warning", icon: Pause, color: "bg-foreground/50" },
  stopped: { badge: "neutral", icon: Square, color: "bg-muted-foreground/60" },
  failed: { badge: "danger", icon: CircleAlert, color: "bg-foreground/40" },
  completed: { badge: "success", icon: Check, color: "bg-brand" },
};

const kindIcon = {
  "compress-upload": UploadCloud,
  "download-extract": Download,
  "copy-selected": Images,
  "watch-upload": Eye,
  watcher: Eye,
};

function folderNameFromPath(path: string): string {
  const pathWithoutTrailingSeparators = path.replace(/[\\/]+$/, "");
  return pathWithoutTrailingSeparators.split(/[\\/]/).pop() || path;
}

/** Windows extended-length paths (`\\?\D:\...`) are an implementation detail. */
function stripVerbatimPrefix(path: string): string {
  return path.replace(/^\\\\\?\\UNC\\/, "\\\\").replace(/^\\\\\?\\/, "");
}

// The backend reports compress-upload progress as one number:
// compressing 0–35, uploading 35–95, sharing/finalising 96–100.
const COMPRESS_END = 35;
const UPLOAD_END = 95;

interface TaskPhase {
  key: "compress" | "upload";
  label: string;
  progressLabel: string;
  icon: typeof Archive;
  barClass: string;
  textClass: string;
  value: number;
  active: boolean;
  detail?: string;
}

function compressUploadPhases(task: Task, t: Messages): TaskPhase[] {
  const done = task.status === "completed";
  const clamp = (value: number) => Math.min(100, Math.max(0, value));
  const compressValue = done ? 100 : clamp((task.progress / COMPRESS_END) * 100);
  const uploadValue = done
    ? 100
    : clamp(((task.progress - COMPRESS_END) / (UPLOAD_END - COMPRESS_END)) * 100);
  const compressing = compressValue < 100;
  const bytes = task.bytesTotal > 0
    ? `${formatBytes(task.bytesProcessed)} / ${formatBytes(task.bytesTotal)}`
    : undefined;

  return [
    {
      key: "compress",
      label: t.taskCard.compress,
      progressLabel: t.taskCard.compressionProgress,
      icon: Archive,
      barClass: "bg-brand",
      textClass: "text-brand",
      value: compressValue,
      active: !done && compressing,
      detail: compressing ? bytes : undefined,
    },
    {
      key: "upload",
      label: t.taskCard.upload,
      progressLabel: t.taskCard.uploadProgress,
      icon: UploadCloud,
      barClass: "bg-blue-600 dark:bg-blue-500",
      textClass: "text-blue-600 dark:text-blue-400",
      value: uploadValue,
      active: !done && !compressing,
      detail: compressing
        ? t.taskCard.waiting
        : task.stage === "sharing"
          ? t.taskStage.sharing
          : done
            ? task.bytesTotal > 0 ? formatBytes(task.bytesTotal) : undefined
            : bytes,
    },
  ];
}

export function TaskCard({ task }: { task: Task }) {
  const { language, t } = useI18n();
  const [controlBusy, setControlBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [copied, setCopied] = useState(false);
  const [missingCopied, setMissingCopied] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [missingFolderPath, setMissingFolderPath] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const upsertTask = useAppStore((state) => state.upsertTask);
  const removeTask = useAppStore((state) => state.removeTask);
  const appearance = statusAppearance[task.status];
  const StatusIcon = appearance.icon;
  const KindIcon = kindIcon[task.kind] ?? Archive;
  const isWatcherAggregate = isWatcherAggregateTask(task);
  const isStandaloneTask = !isWatcherAggregate && !isWatcherChildTask(task);
  const canTogglePause =
    !isWatcherAggregate && (task.status === "running" || task.status === "paused");
  const canStop =
    isStandaloneTask &&
    (task.status === "queued" ||
      task.status === "running" ||
      task.status === "paused" ||
      task.status === "waiting_for_network");
  const canRetry =
    isStandaloneTask && (task.status === "failed" || task.status === "stopped");
  // Deleting an active task cancels its compression/transfer, so ask once.
  const deleteNeedsConfirm = canStop;
  const displayProgress = task.status === "completed" ? 100 : task.progress;
  const showCopyLink =
    task.status === "completed" && task.kind === "compress-upload" && Boolean(task.driveWebViewLink);
  const isCopySelected = task.kind === "copy-selected";
  const hasLocalDestination = task.kind === "download-extract" || isCopySelected;
  const missingNames = isCopySelected ? task.filesFailed ?? 0 : 0;
  const displaySourcePath = stripVerbatimPrefix(task.sourcePath);
  const phases = task.kind === "compress-upload" ? compressUploadPhases(task, t) : null;
  const trackedFolderName = isWatcherAggregate ? folderNameFromPath(task.sourcePath) : undefined;
  const driveFolderName = task.driveFolderName ?? t.common.unknownFolder;

  useEffect(() => {
    if (!menuOpen) {
      setConfirmingDelete(false);
      return;
    }

    function closeOnOutsidePointer(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  async function togglePause() {
    setControlBusy(true);
    setActionError(null);
    try {
      upsertTask(task.status === "paused" ? await resumeTask(task.id) : await pauseTask(task.id));
    } catch (error) {
      setActionError(error instanceof Error ? error.message : String(error));
    } finally {
      setControlBusy(false);
    }
  }

  async function stop() {
    setControlBusy(true);
    setActionError(null);
    try {
      upsertTask(await stopTask(task.id));
    } catch (error) {
      setActionError(error instanceof Error ? error.message : String(error));
    } finally {
      setControlBusy(false);
    }
  }

  async function retry() {
    setControlBusy(true);
    setActionError(null);
    try {
      upsertTask(await retryTask(task.id));
    } catch (error) {
      setActionError(error instanceof Error ? error.message : String(error));
    } finally {
      setControlBusy(false);
    }
  }

  async function copyShareLink() {
    if (!task.driveWebViewLink) return;
    setMenuOpen(false);
    setActionError(null);
    try {
      await navigator.clipboard.writeText(task.driveWebViewLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : String(error));
    }
  }

  async function copyMissingNames() {
    setActionError(null);
    try {
      const names = missingNamesFromLogs(await listTaskLogs(task.id));
      if (!names.length) {
        setActionError(t.taskCard.missingNamesUnavailable);
        return;
      }
      await navigator.clipboard.writeText(names.join("\n"));
      setMissingCopied(true);
      window.setTimeout(() => setMissingCopied(false), 1800);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : String(error));
    }
  }

  async function openDestinationFolder() {
    if (!task.destinationPath) return;
    setMenuOpen(false);
    setControlBusy(true);
    setActionError(null);
    setMissingFolderPath(null);
    try {
      await openFolder(task.destinationPath);
    } catch (error) {
      if (isOpenFolderError(error) && error.code === "folder_not_found") {
        setMissingFolderPath(task.destinationPath);
      } else {
        const message = isOpenFolderError(error)
          ? error.message
          : error instanceof Error
            ? error.message
            : String(error);
        setActionError(message);
      }
    } finally {
      setControlBusy(false);
    }
  }

  function closeMissingFolderDialog() {
    setMissingFolderPath(null);
    menuRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }

  async function deleteTask() {
    if (deleteNeedsConfirm && !confirmingDelete) {
      setConfirmingDelete(true);
      return;
    }
    setMenuOpen(false);
    setActionError(null);
    // Watcher aggregates and their child uploads are owned by the watcher
    // lifecycle; only standalone tasks have a persisted row and cached ZIP.
    if (isWatcherAggregate || isWatcherChildTask(task)) {
      removeTask(task.id);
      return;
    }
    setControlBusy(true);
    try {
      await deleteTaskCommand(task.id);
      removeTask(task.id);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : String(error));
    } finally {
      setControlBusy(false);
    }
  }

  return (
    <Card className="w-full min-w-0 max-w-full overflow-hidden p-4 transition-all hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md">
      <div className="flex min-w-0 items-start gap-3.5">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl border border-brand/20 bg-brand/10 text-brand">
          <KindIcon className="size-[18px]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-semibold">{task.name}</h3>
              {isWatcherAggregate ? (
                <div className="mt-1 grid min-w-0 gap-0.5 text-[11px] text-muted-foreground">
                  <p className="flex min-w-0 items-center gap-1.5">
                    <span className="shrink-0">{t.taskCard.trackingFolder}</span>
                    <span className="min-w-0 flex-1 truncate font-medium text-foreground/80" title={task.sourcePath}>
                      {trackedFolderName}
                    </span>
                  </p>
                  <p className="flex min-w-0 items-center gap-1.5">
                    <span className="shrink-0">{t.taskCard.googleDrive}</span>
                    <span
                      className="min-w-0 flex-1 truncate font-medium text-foreground/80"
                      title={task.driveFolderName}
                    >
                      {driveFolderName}
                    </span>
                    <span className="shrink-0">· {t.taskStage[task.stage]}</span>
                  </p>
                </div>
              ) : t.taskStage[task.stage] === t.taskStatus[task.status] ? null : (
                <p className="mt-1 truncate text-[11px] text-muted-foreground" title={displaySourcePath}>
                  {t.taskStage[task.stage]}
                </p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {showCopyLink ? (
                <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs" onClick={copyShareLink}>
                  {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
                  {copied ? t.taskCard.copied : t.taskCard.copyLink}
                </Button>
              ) : null}
              <Badge variant={appearance.badge}>
                <StatusIcon className={cn("mr-1 size-3", task.status === "running" && "animate-spin")} />
                {task.status === "running"
                  ? task.etaSeconds && task.etaSeconds > 0
                    ? formatEta(task.etaSeconds, language)
                    : t.taskCard.estimating
                  : t.taskStatus[task.status]}
              </Badge>
              <div ref={menuRef} className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  aria-label={t.taskCard.moreOptions(task.name)}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen((open) => !open)}
                >
                  <Ellipsis className="size-4" />
                </Button>
                {menuOpen ? (
                  <div
                    role="menu"
                    aria-label={t.taskCard.taskActions(task.name)}
                    className="absolute right-0 top-full z-50 mt-1.5 min-w-40 rounded-xl border border-border bg-card p-1.5 shadow-lg"
                  >
                    {!hasLocalDestination && task.driveWebViewLink ? (
                      <button
                        type="button"
                        role="menuitem"
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-foreground outline-none transition-colors hover:bg-accent focus:bg-accent"
                        onClick={copyShareLink}
                      >
                        <Copy className="size-3.5" />
                        {isWatcherAggregate ? t.taskCard.copyFolderLink : t.taskCard.copyLink}
                      </button>
                    ) : null}
                    {hasLocalDestination && task.destinationPath ? (
                      <button
                        type="button"
                        role="menuitem"
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-foreground outline-none transition-colors hover:bg-accent focus:bg-accent disabled:pointer-events-none disabled:opacity-50"
                        disabled={controlBusy}
                        onClick={openDestinationFolder}
                      >
                        <FolderOpen className="size-3.5" />
                        {t.taskCard.openFolder}
                      </button>
                    ) : null}
                    <div role="separator" className="my-1 border-t border-border/70" />
                    <button
                      type="button"
                      role="menuitem"
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-foreground outline-none transition-colors hover:bg-accent focus:bg-accent disabled:pointer-events-none disabled:opacity-50"
                      disabled={controlBusy}
                      title={confirmingDelete
                        ? isCopySelected ? t.taskCard.confirmStopCopyTitle : t.taskCard.confirmDeleteTitle
                        : undefined}
                      onClick={deleteTask}
                    >
                      <Trash2 className="size-3.5" />
                      {confirmingDelete ? t.taskCard.stopAndDeleteTask : t.taskCard.deleteTask}
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {phases ? (
            <div className="mt-4 grid grid-cols-[3fr_7fr] gap-3">
              {phases.map((phase) => (
                <div key={phase.key} className="min-w-0">
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <phase.icon className={cn("size-3 shrink-0", phase.active && phase.textClass)} />
                      <span className={cn("font-medium", phase.active || phase.value >= 100 ? "text-foreground" : undefined)}>
                        {phase.label}
                      </span>
                      {phase.detail ? <span className="truncate">· {phase.detail}</span> : null}
                    </span>
                    <span className={cn("shrink-0", phase.active ? "font-semibold text-foreground" : undefined)}>
                      {phase.value >= 100 ? <Check className={cn("size-3", phase.textClass)} aria-label={t.common.done} /> : `${Math.round(phase.value)}%`}
                    </span>
                  </div>
                  <Progress
                    value={phase.value}
                    label={phase.progressLabel}
                    indicatorClassName={cn(
                      // Keep each phase's own colour; only a stalled or failed
                      // active phase switches to the status colour as a warning.
                      phase.active && task.status !== "running" ? appearance.color : phase.barClass,
                      phase.active && task.status === "running" && "animate-pulse",
                    )}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4">
              <div className="mb-2 flex justify-between text-[11px] text-muted-foreground">
                {isWatcherAggregate ? (
                  <span className="flex items-center gap-3">
                    <span>{t.taskCard.detected(task.filesDetected ?? 0)}</span>
                    <span>{t.taskCard.uploaded(task.filesUploaded ?? 0)}</span>
                  </span>
                ) : isCopySelected ? (
                  <span className="flex min-w-0 flex-wrap items-center gap-x-3">
                    <span className="font-medium text-foreground">
                      {t.taskCard.photosCopied(task.filesUploaded ?? 0, task.filesDetected ?? 0)}
                    </span>
                    {missingNames > 0 ? (
                      <span className="flex items-center gap-1 font-medium text-foreground">
                        <CircleAlert className="size-3" /> {t.taskCard.namesMissing(missingNames)}
                      </span>
                    ) : null}
                    {task.bytesTotal > 0 ? (
                      <span>{formatBytes(task.bytesProcessed)} / {formatBytes(task.bytesTotal)}</span>
                    ) : null}
                  </span>
                ) : (
                  <span>
                    {formatBytes(task.bytesProcessed)} / {formatBytes(task.bytesTotal)}
                  </span>
                )}
                <span className="font-semibold text-foreground">{Math.round(displayProgress)}%</span>
              </div>
              <Progress
                value={displayProgress}
                label={isWatcherAggregate ? t.taskCard.watcherProgress : t.taskCard.taskProgress}
                indicatorClassName={cn(appearance.color, task.status === "running" && "animate-pulse")}
              />
            </div>
          )}

          <div className="mt-3 flex min-h-5 items-center justify-between text-[11px] text-muted-foreground">
            <div className="flex min-w-0 flex-1 items-center gap-3 overflow-hidden">
              {task.speedBytesPerSecond ? <span>{formatBytes(task.speedBytesPerSecond)}/s</span> : null}
              {task.status !== "running" && task.etaSeconds ? <span>{formatEta(task.etaSeconds, language)}</span> : null}
              {task.retryCount > 0 ? (
                <span className="flex items-center gap-1"><RotateCcw className="size-3" /> {t.taskCard.retryCount(task.retryCount)}</span>
              ) : null}
              {actionError ? (
                <span role="alert" className="truncate font-medium text-foreground">
                  {actionError}
                </span>
              ) : task.status === "waiting_for_network" ? (
                <span className="truncate text-foreground/80" title={task.errorMessage}>
                  {t.taskCard.resumesAutomatically}
                </span>
              ) : task.errorMessage ? (
                <span className="truncate font-medium text-foreground">{task.errorMessage}</span>
              ) : null}
            </div>
            <span className="ml-3 shrink-0">{formatRelativeTimeLocalized(task.updatedAt, language)}</span>
          </div>
          {task.status === "completed" && task.kind === "download-extract" && task.destinationPath ? (
            <div className="mt-3 flex justify-end border-t border-border/60 pt-3">
              <Button variant="outline" size="sm" className="h-7" disabled={controlBusy} onClick={openDestinationFolder}>
                <FolderOpen className="size-3" /> {t.taskCard.showInFolder}
              </Button>
            </div>
          ) : null}
          {isCopySelected && (missingNames > 0 || (task.status === "completed" && task.destinationPath)) ? (
            <div className="mt-3 flex justify-end gap-2 border-t border-border/60 pt-3">
              {missingNames > 0 ? (
                <Button variant="outline" size="sm" className="h-7" onClick={copyMissingNames}>
                  {missingCopied ? <Check className="size-3" /> : <Copy className="size-3" />}
                  {missingCopied ? t.taskCard.copied : t.taskCard.copyMissingNames}
                </Button>
              ) : null}
              {task.status === "completed" && task.destinationPath ? (
                <Button variant="outline" size="sm" className="h-7" disabled={controlBusy} onClick={openDestinationFolder}>
                  <FolderOpen className="size-3" /> {t.taskCard.openFolder}
                </Button>
              ) : null}
            </div>
          ) : null}
          {(canTogglePause || canStop || canRetry) ? (
            <div className="mt-3 flex justify-end gap-2 border-t border-border/60 pt-3">
              {canTogglePause ? (
                <Button variant="outline" size="sm" className="h-7" disabled={controlBusy} onClick={togglePause}>
                  {task.status === "paused" ? <Play className="size-3" /> : <Pause className="size-3" />}
                  {task.status === "paused" ? t.common.resume : t.common.pause}
                </Button>
              ) : null}
              {canStop ? (
                <Button variant="outline" size="sm" className="h-7" disabled={controlBusy} onClick={stop}>
                  <Square className="size-3" /> {t.common.stop}
                </Button>
              ) : null}
              {canRetry ? (
                <Button variant="outline" size="sm" className="h-7" disabled={controlBusy} onClick={retry}>
                  <RotateCcw className="size-3" /> {t.common.retry}
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
      <AlertDialog
        open={missingFolderPath !== null}
        title={t.taskCard.missingFolderTitle}
        description={t.taskCard.missingFolderDescription}
        onClose={closeMissingFolderDialog}
      >
        <div className="mt-4 rounded-xl bg-muted/70 px-3 py-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            {t.taskCard.folderPath}
          </p>
          <code className="mt-1 block break-all text-xs text-foreground">
            {missingFolderPath}
          </code>
        </div>
      </AlertDialog>
    </Card>
  );
}
