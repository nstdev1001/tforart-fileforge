import { zodResolver } from "@hookform/resolvers/zod";
import { isTauri } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import {
  ArrowRight,
  Clock3,
  Cloud,
  Copy,
  Eye,
  FolderOpen,
  HardDrive,
  LoaderCircle,
  Pause,
  Pencil,
  Play,
  Telescope,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { DriveFolderPicker, type DriveFolderSelection } from "@/components/google/drive-folder-picker";
import { PanelArrow, PanelFlow, PanelTitle } from "@/components/tasks/form-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatRelativeTimeLocalized, useI18n } from "@/lib/i18n";
import { mergeRecordsByUpdatedAt } from "@/lib/record-utils";
import {
  createWatcher,
  deleteWatcher,
  listWatchers,
  pickFolder,
  restartWatcher,
  stopWatcher,
} from "@/lib/tauri";
import { useAppStore } from "@/store/app-store";
import type { FolderWatcher, WatcherStatus } from "@/types/task";

const EXTENSION_GROUPS = [
  {
    key: "imagesGroup" as const,
    extensions: ["jpg", "jpeg", "png"],
  },
  {
    key: "videosGroup" as const,
    extensions: ["mp4", "mov"],
  },
] as const;
const ALL_EXTENSIONS = EXTENSION_GROUPS.flatMap((group) => [...group.extensions]);

interface WatcherForm {
  name: string;
  localPath: string;
  driveFolderId: string;
  settlingDelaySeconds: number;
  extensions: string[];
}

const statusVariant: Record<WatcherStatus, "info" | "warning" | "neutral" | "danger"> = {
  watching: "info",
  draining: "warning",
  stopped: "neutral",
  failed: "danger",
};

export function WatchersPage() {
  const { language, t } = useI18n();
  const removeTask = useAppStore((state) => state.removeTask);
  const [watchers, setWatchers] = useState<FolderWatcher[]>([]);
  const [showDrivePicker, setShowDrivePicker] = useState(false);
  const [driveFolderName, setDriveFolderName] = useState("My Drive");
  const [nativeError, setNativeError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [showExtensionPicker, setShowExtensionPicker] = useState(false);
  const extensionPickerRef = useRef<HTMLDivElement>(null);

  const formSchema = useMemo(
    () =>
      z.object({
        name: z.string().max(100),
        localPath: z.string().min(1, t.watchersPage.localRequired),
        driveFolderId: z.string().min(1, t.watchersPage.driveRequired).max(256),
        settlingDelaySeconds: z.number().int().min(1).max(10),
        extensions: z.array(z.string()).min(1, t.watchersPage.extensionsRequired),
      }),
    [t],
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting, isValid },
  } = useForm<WatcherForm>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      localPath: "",
      driveFolderId: "root",
      settlingDelaySeconds: 3,
      extensions: ALL_EXTENSIONS,
    },
  });
  const selectedPath = watch("localPath");
  const selectedExtensions = watch("extensions");

  useEffect(() => {
    if (!showExtensionPicker) return;

    function closePicker(event: PointerEvent) {
      if (!extensionPickerRef.current?.contains(event.target as Node)) {
        setShowExtensionPicker(false);
      }
    }

    function closePickerOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setShowExtensionPicker(false);
    }

    document.addEventListener("pointerdown", closePicker);
    document.addEventListener("keydown", closePickerOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closePicker);
      document.removeEventListener("keydown", closePickerOnEscape);
    };
  }, [showExtensionPicker]);

  useEffect(() => {
    let disposed = false;
    let unlisten: (() => void) | undefined;

    async function subscribeAndHydrate() {
      try {
        const dispose = await listen<FolderWatcher>("watcher-progress", (event) => {
          setWatchers((current) => mergeRecordsByUpdatedAt(current, [event.payload], true));
        });
        if (disposed) {
          dispose();
          return;
        }
        unlisten = dispose;
      } catch {
        // Event listening is only available inside Tauri.
      }

      if (disposed) return;
      try {
        const records = await listWatchers();
        if (!disposed) {
          setWatchers((current) => mergeRecordsByUpdatedAt(current, records));
        }
      } catch (error) {
        if (!disposed && isTauri()) {
          const message = error instanceof Error ? error.message : String(error);
          setNativeError(t.watchersPage.loadError(message));
        }
      }
    }

    void subscribeAndHydrate();
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, [t]);

  async function chooseFolder() {
    setNativeError(null);
    try {
      const path = await pickFolder();
      if (path) setValue("localPath", path, { shouldValidate: true });
    } catch (error) {
      setNativeError(error instanceof Error ? error.message : String(error));
    }
  }

  async function submit(values: WatcherForm) {
    setNativeError(null);
    try {
      const record = await createWatcher({
        name: values.name,
        localPath: values.localPath,
        driveFolderId: values.driveFolderId.trim(),
        settlingDelayMs: values.settlingDelaySeconds * 1_000,
        includeExtensions: values.extensions,
      });
      setWatchers((current) => mergeRecordsByUpdatedAt(current, [record]));
      reset();
      setDriveFolderName(t.common.myDrive);
      setShowExtensionPicker(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setNativeError(message);
      try {
        const records = await listWatchers();
        setWatchers((current) => mergeRecordsByUpdatedAt(current, records));
      } catch (refreshError) {
        const refreshMessage = refreshError instanceof Error
          ? refreshError.message
          : String(refreshError);
        setNativeError(t.watchersPage.refreshError(message, refreshMessage));
      }
    }
  }

  function toggleExtension(extension: string) {
    const nextExtensions = selectedExtensions.includes(extension)
      ? selectedExtensions.filter((value) => value !== extension)
      : ALL_EXTENSIONS.filter((value) => value === extension || selectedExtensions.includes(value));
    setValue("extensions", nextExtensions, { shouldDirty: true, shouldValidate: true });
  }

  function toggleAllExtensions() {
    setValue(
      "extensions",
      selectedExtensions.length === ALL_EXTENSIONS.length ? [] : [...ALL_EXTENSIONS],
      { shouldDirty: true, shouldValidate: true },
    );
  }

  function chooseDriveFolder(folder: DriveFolderSelection) {
    setValue("driveFolderId", folder.id, { shouldDirty: true, shouldValidate: true });
    setDriveFolderName(folder.name);
    setShowDrivePicker(false);
  }

  async function toggleWatcher(watcher: FolderWatcher) {
    setBusyId(watcher.id);
    setNativeError(null);
    try {
      if (watcher.enabled) await stopWatcher(watcher.id);
      else {
        const updated = await restartWatcher(watcher.id);
        setWatchers((current) => mergeRecordsByUpdatedAt(current, [updated]));
      }
    } catch (error) {
      setNativeError(error instanceof Error ? error.message : String(error));
    } finally {
      setBusyId(null);
    }
  }

  async function removeWatcher(watcher: FolderWatcher) {
    setBusyId(watcher.id);
    setNativeError(null);
    try {
      await deleteWatcher(watcher.id);
      setWatchers((current) => current.filter((item) => item.id !== watcher.id));
      removeTask(`watcher:${watcher.id}`);
    } catch (error) {
      setNativeError(error instanceof Error ? error.message : String(error));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-6">
      <form className="shrink-0 space-y-4" onSubmit={handleSubmit(submit)}>
        <PanelFlow>
          <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
            <PanelTitle step="1" icon={<HardDrive className="size-4" />} title={t.common.local} hint={t.watchersPage.localHint} />
            <label className="flex flex-col gap-2 text-xs font-semibold">
              <span>{t.watchersPage.nameLabel}</span>
              <Input placeholder={t.watchersPage.namePlaceholder} {...register("name")} />
            </label>
            <label className="flex flex-col gap-2 text-xs font-semibold">
              <span>{t.watchersPage.localFolderLabel}</span>
              <div className="flex gap-2">
                <Input readOnly value={selectedPath} placeholder={t.watchersPage.localFolderPlaceholder} className="min-w-0 flex-1" />
                <Button type="button" variant="outline" onClick={chooseFolder}><FolderOpen className="size-4" /> {t.common.browse}</Button>
              </div>
              <input type="hidden" {...register("localPath")} />
              {errors.localPath ? <span className="block font-normal text-foreground/80">{errors.localPath.message}</span> : null}
            </label>
            <div className="grid gap-4 sm:grid-cols-[1fr_1.4fr]">
              <label className="flex flex-col gap-2 text-xs font-semibold">
                <span>{t.watchersPage.stabilityDelayLabel}</span>
                <Input type="number" min={1} max={10} {...register("settlingDelaySeconds", { valueAsNumber: true })} />
                {errors.settlingDelaySeconds ? <span className="block font-normal text-foreground/80">{t.watchersPage.stabilityDelayError}</span> : null}
              </label>
              <div className="flex flex-col gap-2 text-xs font-semibold" ref={extensionPickerRef}>
                <label className="block" htmlFor="included-extensions">{t.watchersPage.includedExtensionsLabel}</label>
                <div className="relative">
                  <Input
                    id="included-extensions"
                    className="pr-11"
                    readOnly
                    value={selectedExtensions.map((extension) => `.${extension}`).join(", ")}
                    placeholder={t.watchersPage.noExtensionsPlaceholder}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0"
                    aria-label={t.watchersPage.editExtensionsAria}
                    aria-expanded={showExtensionPicker}
                    aria-controls="included-extensions-picker"
                    aria-haspopup="dialog"
                    onClick={() => setShowExtensionPicker((value) => !value)}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  {showExtensionPicker ? (
                    <div
                      id="included-extensions-picker"
                      className="absolute right-0 top-12 z-20 w-full min-w-72 rounded-xl border border-border bg-card p-3 text-card-foreground shadow-xl"
                      role="dialog"
                      aria-label={t.watchersPage.chooseExtensionsAria}
                    >
                      <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 hover:bg-accent">
                        <input
                          className="size-4 accent-brand"
                          type="checkbox"
                          ref={(element) => {
                            if (element) {
                              element.indeterminate = selectedExtensions.length > 0
                                && selectedExtensions.length < ALL_EXTENSIONS.length;
                            }
                          }}
                          checked={selectedExtensions.length === ALL_EXTENSIONS.length}
                          onChange={toggleAllExtensions}
                        />
                        <span className="text-xs font-semibold">{t.watchersPage.selectAll}</span>
                      </label>
                      <div className="my-2 border-t border-border/70" />
                      <div className="grid grid-cols-2 gap-x-4">
                        {EXTENSION_GROUPS.map((group) => (
                          <div key={group.key}>
                            <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t.watchersPage[group.key]}</p>
                            {group.extensions.map((extension) => (
                              <label key={extension} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 font-normal hover:bg-accent">
                                <input
                                  className="size-4 accent-brand"
                                  type="checkbox"
                                  checked={selectedExtensions.includes(extension)}
                                  onChange={() => toggleExtension(extension)}
                                />
                                <span>.{extension}</span>
                              </label>
                            ))}
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 flex justify-end border-t border-border/70 pt-3">
                        <Button type="button" size="sm" onClick={() => setShowExtensionPicker(false)}>{t.common.done}</Button>
                      </div>
                    </div>
                  ) : null}
                </div>
                {errors.extensions ? <span className="block font-normal text-foreground/80">{errors.extensions.message}</span> : null}
              </div>
            </div>
          </section>

          <PanelArrow icon={<ArrowRight className="size-6" />} />

          <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
            <PanelTitle step="2" icon={<Cloud className="size-4" />} title={t.common.googleDrive} hint={t.watchersPage.driveHint} />
            <div className="flex flex-col gap-2 text-xs font-semibold">
              <label className="block" htmlFor="watcher-drive-destination">{t.watchersPage.driveDestinationLabel}</label>
              <div className="flex gap-2">
                <Input id="watcher-drive-destination" readOnly value={driveFolderName} className="min-w-0 flex-1" />
                <Button type="button" variant="outline" onClick={() => setShowDrivePicker(true)}>
                  <FolderOpen className="size-4" /> {t.common.browseDrive}
                </Button>
              </div>
              <input type="hidden" {...register("driveFolderId")} />
              {errors.driveFolderId ? <span className="block font-normal text-foreground/80">{errors.driveFolderId.message}</span> : null}
            </div>
            <p className="flex items-center gap-2 rounded-xl border border-border/60 bg-muted/60 px-3.5 py-2.5 text-[11px] text-muted-foreground">
              <Telescope className="size-3.5 shrink-0 text-brand" /> {t.watchersPage.autoStopNotice}
            </p>
          </section>
        </PanelFlow>

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting || !isValid}>
            {isSubmitting ? <LoaderCircle className="size-4 animate-spin" /> : <Eye className="size-4" />}
            {isSubmitting ? t.watchersPage.starting : t.watchersPage.startWatching}
          </Button>
        </div>
      </form>

      <section aria-label={t.watchersPage.sectionAria} className="flex min-h-0 flex-1 flex-col gap-3">
        <div className="flex shrink-0 items-center justify-between border-b border-border pb-2">
          <h2 className="text-sm font-semibold">{t.watchersPage.trackedFolders}</h2>
          <span className="text-xs text-muted-foreground">{watchers.length}</span>
        </div>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
          {nativeError ? <p className="rounded-xl border border-foreground/20 bg-foreground/[0.06] px-4 py-3 text-xs text-foreground">{nativeError}</p> : null}

          {watchers.length ? (
            <div className="grid gap-4 xl:grid-cols-2">
              {watchers.map((watcher) => (
                <Card key={watcher.id} className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="grid size-10 shrink-0 place-items-center rounded-xl border border-brand/20 bg-brand/10 text-brand"><Telescope className="size-[18px]" /></div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold">{watcher.name}</h3>
                          <p className="mt-1 truncate text-[11px] text-muted-foreground" title={watcher.localPath}>{watcher.localPath}</p>
                        </div>
                        <Badge variant={statusVariant[watcher.status]}>{t.watcherStatus[watcher.status]}</Badge>
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-2 text-center">
                        <div className="rounded-xl border border-border/60 bg-muted/60 p-2.5"><p className="text-lg font-semibold">{watcher.filesDetected}</p><p className="text-[10px] text-muted-foreground">{t.watchersPage.detected}</p></div>
                        <div className="rounded-xl border border-brand/20 bg-brand/10 p-2.5"><p className="text-lg font-semibold text-brand">{watcher.filesUploaded ?? 0}</p><p className="text-[10px] text-muted-foreground">{t.watchersPage.uploaded}</p></div>
                      </div>
                      <div className="mt-3 space-y-1 text-[11px] text-muted-foreground">
                        <p>{watcher.includeExtensions.map((value) => `.${value}`).join(", ")} · {t.watchersPage.stableFor(watcher.settlingDelayMs / 1_000)}</p>
                        <p className="flex items-center gap-1"><Clock3 className="size-3" /> {t.watchersPage.lastActivity(watcher.lastActivityAt ? formatRelativeTimeLocalized(watcher.lastActivityAt, language) : "—")}</p>
                        {watcher.errorMessage ? <p className="text-foreground/85">{watcher.errorMessage}</p> : null}
                      </div>
                      <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-border/60 pt-3">
                        {watcher.driveWebViewLink ? (
                          <Button variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(watcher.driveWebViewLink!)}><Copy className="size-3" /> {t.watchersPage.copyFolderLink}</Button>
                        ) : null}
                        <Button variant="outline" size="sm" disabled={busyId === watcher.id || watcher.status === "draining"} onClick={() => toggleWatcher(watcher)}>
                          {watcher.enabled ? <Pause className="size-3" /> : <Play className="size-3" />}{watcher.enabled ? t.common.stop : t.watchersPage.startAgain}
                        </Button>
                        {!watcher.enabled ? <Button variant="ghost" size="sm" disabled={busyId === watcher.id} onClick={() => removeWatcher(watcher)}><Trash2 className="size-3" /> {t.common.delete}</Button> : null}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-border bg-card/40 px-4 py-8 text-center text-xs text-muted-foreground">
              {t.watchersPage.empty}
            </p>
          )}
        </div>
      </section>

      <DriveFolderPicker
        open={showDrivePicker}
        onClose={() => setShowDrivePicker(false)}
        onSelect={chooseDriveFolder}
      />
    </div>
  );
}
