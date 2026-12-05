import { zodResolver } from "@hookform/resolvers/zod";
import { Archive, ArrowRight, Cloud, FolderOpen, HardDrive, LoaderCircle, ShieldCheck, Wrench } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { DriveFolderPicker, type DriveFolderSelection } from "@/components/google/drive-folder-picker";
import { SevenZipSetupDialog } from "@/components/settings/seven-zip-setup-dialog";
import { PanelArrow, PanelFlow, PanelTitle } from "@/components/tasks/form-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { isMissingSevenZipError, toErrorMessage, unavailableSevenZipStatus } from "@/lib/seven-zip";
import {
  getSevenZipStatus,
  pickFolder,
  startCompressUpload,
  type SevenZipStatus,
} from "@/lib/tauri";
import { useAppStore } from "@/store/app-store";

interface FormValues {
  sourcePath: string;
  archiveName: string;
  driveFolderId: string;
  makePublic: boolean;
}

export function NewCompressUploadForm({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const upsertTask = useAppStore((state) => state.upsertTask);
  const [sevenZip, setSevenZip] = useState<SevenZipStatus | null>(null);
  const [sevenZipDialogOpen, setSevenZipDialogOpen] = useState(false);
  const [sevenZipIssue, setSevenZipIssue] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showDrivePicker, setShowDrivePicker] = useState(false);
  const [driveFolderName, setDriveFolderName] = useState("My Drive");

  const formSchema = useMemo(
    () =>
      z.object({
        sourcePath: z.string().min(1, t.uploadForm.sourceRequired),
        archiveName: z.string().max(180),
        driveFolderId: z.string().min(1),
        makePublic: z.boolean(),
      }),
    [t],
  );

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting, isValid } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: { sourcePath: "", archiveName: "", driveFolderId: "root", makePublic: true },
  });
  const sourcePath = watch("sourcePath");

  useEffect(() => {
    let disposed = false;
    getSevenZipStatus()
      .then((status) => {
        if (disposed) return;
        setSevenZip(status);
        if (!status.available) setSevenZipDialogOpen(true);
      })
      .catch((reason) => {
        if (disposed) return;
        setSevenZip(unavailableSevenZipStatus);
        setSevenZipIssue(toErrorMessage(reason));
        setSevenZipDialogOpen(true);
      });
    return () => {
      disposed = true;
    };
  }, []);

  async function chooseFolder() {
    const folder = await pickFolder();
    if (!folder) return;
    setValue("sourcePath", folder, { shouldValidate: true });
    const name = folder.split(/[\\/]/).filter(Boolean).at(-1) ?? "archive";
    setValue("archiveName", `${name}.zip`);
  }

  async function submit(values: FormValues) {
    setError(null);
    try {
      const task = await startCompressUpload({
        sourcePath: values.sourcePath,
        archiveName: values.archiveName || undefined,
        driveFolderId: values.driveFolderId,
        makePublic: values.makePublic,
      });
      upsertTask(task);
      onClose();
    } catch (reason) {
      if (isMissingSevenZipError(reason)) {
        setSevenZip(unavailableSevenZipStatus);
        setSevenZipIssue(null);
        setSevenZipDialogOpen(true);
      } else {
        setError(toErrorMessage(reason));
      }
    }
  }

  function handleSevenZipReady(status: SevenZipStatus) {
    setSevenZip(status);
    setSevenZipIssue(null);
    setError(null);
  }

  function chooseDriveFolder(folder: DriveFolderSelection) {
    setValue("driveFolderId", folder.id, { shouldDirty: true, shouldValidate: true });
    setDriveFolderName(folder.name);
    setShowDrivePicker(false);
  }

  return (
    <>
      <form className="space-y-4" onSubmit={handleSubmit(submit)}>
        <PanelFlow>
          <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
            <PanelTitle step="1" icon={<HardDrive className="size-4" />} title={t.common.local} hint={t.uploadForm.localHint} />
            <div className="flex flex-col gap-2 text-xs font-semibold">
              <label className="block" htmlFor="upload-source">{t.uploadForm.sourceFolder}</label>
              <div className="flex gap-2">
                <Input id="upload-source" readOnly value={sourcePath} placeholder={t.uploadForm.sourcePlaceholder} className="min-w-0 flex-1" />
                <Button type="button" variant="outline" onClick={chooseFolder}><FolderOpen className="size-4" /> {t.common.browse}</Button>
              </div>
              {errors.sourcePath ? <span className="block font-normal text-foreground/80">{errors.sourcePath.message}</span> : null}
            </div>
            <label className="flex flex-col gap-2 text-xs font-semibold">
              <span>{t.uploadForm.zipFilename}</span>
              <Input placeholder={t.uploadForm.zipPlaceholder} {...register("archiveName")} />
            </label>
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/60 bg-muted/60 px-3.5 py-2.5 text-[11px] text-muted-foreground">
              <Archive className="size-3.5 shrink-0 text-brand" />
              <span className="min-w-0 flex-1 truncate">
                {sevenZip === null
                  ? t.uploadForm.checkingSevenZip
                  : sevenZip.available
                    ? sevenZip.version ?? sevenZip.path ?? t.uploadForm.sevenZipReady
                    : t.uploadForm.sevenZipNotConfigured}
              </span>
              {sevenZip !== null && !sevenZip.available ? (
                <Button type="button" variant="outline" size="sm" className="h-7" onClick={() => setSevenZipDialogOpen(true)}>
                  <Wrench className="size-3" /> {t.uploadForm.setUp}
                </Button>
              ) : null}
            </div>
          </section>

          <PanelArrow icon={<ArrowRight className="size-6" />} />

          <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
            <PanelTitle step="2" icon={<Cloud className="size-4" />} title={t.common.googleDrive} hint={t.uploadForm.driveHint} />
            <div className="flex flex-col gap-2 text-xs font-semibold">
              <label className="block" htmlFor="upload-drive-destination">{t.uploadForm.driveDestination}</label>
              <div className="flex gap-2">
                <Input id="upload-drive-destination" readOnly value={driveFolderName} className="min-w-0 flex-1" />
                <Button type="button" variant="outline" onClick={() => setShowDrivePicker(true)}>
                  <FolderOpen className="size-4" /> {t.common.browseDrive}
                </Button>
              </div>
              <input type="hidden" {...register("driveFolderId")} />
            </div>
            <label className="flex h-10 items-center gap-2 rounded-xl border border-border bg-field px-3.5 text-xs font-medium">
              <input type="checkbox" className="size-4 accent-brand" {...register("makePublic")} />
              {t.uploadForm.makePublic}
            </label>
            <p className="flex items-center gap-2 rounded-xl border border-border/60 bg-muted/60 px-3.5 py-2.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="size-3.5 shrink-0 text-brand" /> {t.uploadForm.tempZipNotice}
            </p>
          </section>
        </PanelFlow>

        {error ? <p role="alert" className="rounded-xl border border-foreground/20 bg-foreground/[0.06] px-3.5 py-2.5 text-xs text-foreground">{error}</p> : null}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>{t.common.cancel}</Button>
          <Button type="submit" disabled={isSubmitting || !isValid || !sevenZip?.available}>
            {isSubmitting ? <LoaderCircle className="size-4 animate-spin" /> : <Archive className="size-4" />}
            {isSubmitting ? t.uploadForm.starting : t.uploadForm.submit}
          </Button>
        </div>
      </form>
      <DriveFolderPicker
        open={showDrivePicker}
        onClose={() => setShowDrivePicker(false)}
        onSelect={chooseDriveFolder}
      />
      <SevenZipSetupDialog
        open={sevenZipDialogOpen}
        currentPath={sevenZip?.path}
        issue={sevenZipIssue}
        onClose={() => setSevenZipDialogOpen(false)}
        onReady={handleSevenZipReady}
      />
    </>
  );
}
