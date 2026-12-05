import { AlertCircle, CheckCircle2, Clock3, FileClock, History, LoaderCircle, WifiOff } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatRelativeTimeLocalized, useI18n } from "@/lib/i18n";
import { listTaskLogs } from "@/lib/tauri";
import { isWatcherAggregateTask } from "@/lib/task-utils";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import type { TaskLog } from "@/types/task";

const levelTone: Record<TaskLog["level"], string> = {
  trace: "bg-muted-foreground/45",
  debug: "bg-muted-foreground/70",
  info: "bg-brand",
  warn: "bg-brand/70",
  error: "bg-foreground",
};

export function HistoryPage() {
  const { language, t } = useI18n();
  const tasks = useAppStore((state) => state.tasks);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [logs, setLogs] = useState<TaskLog[]>([]);
  const [loading, setLoading] = useState(false);
  const selectedTask = useMemo(
    () => tasks.find((task) => task.id === selectedId) ?? null,
    [selectedId, tasks],
  );
  const selectedWatcher = selectedTask && isWatcherAggregateTask(selectedTask)
    ? selectedTask
    : null;

  useEffect(() => {
    if (!tasks.length) {
      if (selectedId) setSelectedId(null);
      return;
    }
    if (!selectedId || !tasks.some((task) => task.id === selectedId)) {
      setSelectedId(tasks[0].id);
    }
  }, [selectedId, tasks]);

  useEffect(() => {
    if (!selectedTask || isWatcherAggregateTask(selectedTask)) {
      setLogs([]);
      setLoading(false);
      return;
    }
    let disposed = false;
    setLoading(true);
    listTaskLogs(selectedTask.id)
      .then((records) => {
        if (!disposed) setLogs(records);
      })
      .catch(() => {
        if (!disposed) setLogs([]);
      })
      .finally(() => {
        if (!disposed) setLoading(false);
      });
    return () => {
      disposed = true;
    };
  }, [selectedTask?.id, selectedTask?.kind, selectedTask?.stage, selectedTask?.status]);

  if (!tasks.length) {
    return (
      <Card className="grid min-h-[520px] place-items-center border-dashed bg-card/60 text-center">
        <div className="max-w-sm px-6">
          <History className="mx-auto size-10 text-muted-foreground/60" />
          <h2 className="mt-4 font-semibold">{t.historyPage.emptyTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.historyPage.emptyDescription}</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid min-h-[560px] gap-5 lg:grid-cols-[320px_1fr]">
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border/70">
          <CardTitle className="flex items-center gap-2"><FileClock className="size-4 text-brand" /> {t.historyPage.title}</CardTitle>
          <CardDescription>{t.historyPage.persistedCount(tasks.length)}</CardDescription>
        </CardHeader>
        <div className="max-h-[650px] overflow-y-auto p-2">
          {tasks.map((task) => (
            <button
              type="button"
              key={task.id}
              onClick={() => setSelectedId(task.id)}
              className={cn(
                "w-full rounded-xl px-3 py-3 text-left transition-colors hover:bg-accent/70",
                selectedId === task.id && "bg-accent text-foreground",
              )}
            >
              <span className="block truncate text-xs font-semibold">{task.name}</span>
              <span className="mt-1 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                <span>{t.taskStatus[task.status]} · {t.taskStage[task.stage]}</span>
                <span className="shrink-0">{formatRelativeTimeLocalized(task.updatedAt, language)}</span>
              </span>
            </button>
          ))}
        </div>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="flex-row items-start justify-between gap-3 border-b border-border/70">
          <div className="min-w-0">
            <CardTitle className="truncate">{selectedTask?.name ?? t.historyPage.fallbackTitle}</CardTitle>
            <CardDescription className="mt-1 truncate">{selectedTask?.sourcePath}</CardDescription>
          </div>
          {selectedTask ? (
            <Badge
              variant={selectedTask.status === "completed"
                ? "success"
                : selectedTask.status === "failed"
                  ? "danger"
                  : selectedTask.status === "waiting_for_network"
                    ? "warning"
                    : "info"}
            >
              {t.taskStatus[selectedTask.status]}
            </Badge>
          ) : null}
        </CardHeader>
        <CardContent className="p-5">
          {selectedWatcher ? (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-xl border border-border/60 bg-muted/60 p-4">
                  <p className="text-2xl font-semibold">{selectedWatcher.filesDetected ?? 0}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{t.historyPage.detected}</p>
                </div>
                <div className="rounded-xl border border-brand/20 bg-brand/10 p-4">
                  <p className="text-2xl font-semibold text-brand">{selectedWatcher.filesUploaded ?? 0}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{t.historyPage.uploaded}</p>
                </div>
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{t.historyPage.watcherProgress}</span>
                  <span className="font-semibold text-foreground">{Math.round(selectedWatcher.status === "completed" ? 100 : selectedWatcher.progress)}%</span>
                </div>
                <Progress
                  value={selectedWatcher.status === "completed" ? 100 : selectedWatcher.progress}
                  label={t.historyPage.watcherProgress}
                  indicatorClassName={selectedWatcher.status === "failed" ? "bg-foreground/45" : "bg-brand"}
                />
              </div>
              {selectedWatcher.errorMessage ? (
                <p className="rounded-xl border border-foreground/20 bg-foreground/[0.06] px-4 py-3 text-xs text-foreground">{selectedWatcher.errorMessage}</p>
              ) : null}
              <p className="text-xs leading-relaxed text-muted-foreground">
                {t.historyPage.watcherSummaryNote}
              </p>
            </div>
          ) : loading ? (
            <div className="grid min-h-52 place-items-center text-muted-foreground"><LoaderCircle className="size-5 animate-spin" /></div>
          ) : logs.length ? (
            <ol className="relative ml-2 border-l border-border/80">
              {logs.map((log) => (
                <li key={log.id} className="relative pb-5 pl-6 last:pb-0">
                  <span className={cn("absolute -left-1 top-1 size-2 rounded-full ring-4 ring-card", levelTone[log.level])} />
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="text-[11px] font-semibold text-brand">{log.event}</code>
                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{log.level}</span>
                    <time className="ml-auto text-[10px] text-muted-foreground">{new Date(log.createdAt).toLocaleString(t.locale)}</time>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-foreground/85">{log.message}</p>
                </li>
              ))}
            </ol>
          ) : (
            <div className="grid min-h-52 place-items-center text-center text-muted-foreground">
              <div>
                {selectedTask?.status === "failed"
                  ? <AlertCircle className="mx-auto size-7" />
                  : selectedTask?.status === "completed"
                    ? <CheckCircle2 className="mx-auto size-7" />
                    : selectedTask?.status === "waiting_for_network"
                      ? <WifiOff className="mx-auto size-7" />
                      : <Clock3 className="mx-auto size-7" />}
                <p className="mt-2 text-xs">
                  {selectedTask?.status === "waiting_for_network"
                    ? t.historyPage.waitingForNetworkNote
                    : t.historyPage.noLogs}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
