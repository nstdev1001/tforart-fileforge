import { zodResolver } from "@hookform/resolvers/zod";
import { Archive, ArrowRight, Cloud, Download, FolderOpen, HardDrive, LoaderCircle, ShieldCheck, Wrench } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { SevenZipSetupDialog } from "@/components/settings/seven-zip-setup-dialog";
import { PanelArrow, PanelFlow, PanelTitle } from "@/components/tasks/form-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { isMissingSevenZipError, toErrorMessage, unavailableSevenZipStatus } from "@/lib/seven-zip";
import { getSevenZipStatus, pickFolder, startDownloadExtract, type SevenZipStatus } from "@/lib/tauri";
import { useAppStore } from "@/store/app-store";

interface FormValues {
  driveLinkOrId: string;
  destinationPath: string;
  createSubfolder: boolean;
}

export function NewDownloadExtractForm({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const upsertTask = useAppStore((state) => state.upsertTask);
  const [sevenZip, setSevenZip] = useState<SevenZipStatus | null>(null);
  const [sevenZipDialogOpen, setSevenZipDialogOpen] = useState(false);
  const [sevenZipIssue, setSevenZipIssue] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const formSchema = useMemo(
    () =>
      z.object({
        driveLinkOrId: z.string().min(10, t.downloadForm.linkRequired),
        destinationPath: z.string().min(1, t.downloadForm.destinationRequired),
        createSubfolder: z.boolean(),
      }),
    [t],
  );

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting, isValid } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: { driveLinkOrId: "", destinationPath: "", createSubfolder: true },
  });
  const destinationPath = watch("destinationPath");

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

  async function chooseDestination() {
    const folder = await pickFolder();
    if (folder) setValue("destinationPath", folder, { shouldValidate: true });
  }

  async function submit(values: FormValues) {
    setError(null);
    try {
      const task = await startDownloadExtract(values);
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

  return (
    <>
      <form className="space-y-4" onSubmit={handleSubmit(submit)}>
        <PanelFlow>
          <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
            <PanelTitle step="1" icon={<Cloud className="size-4" />} title={t.common.googleDrive} hint={t.downloadForm.driveHint} />
            <label className="flex flex-col gap-2 text-xs font-semibold">
              <span>{t.downloadForm.driveLinkLabel}</span>
              <Input placeholder="https://drive.google.com/file/d/.../view" {...register("driveLinkOrId")} />
              {errors.driveLinkOrId ? <span className="block font-normal text-foreground/80">{errors.driveLinkOrId.message}</span> : null}
            </label>
            <p className="flex items-center gap-2 rounded-xl border border-border/60 bg-muted/60 px-3.5 py-2.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="size-3.5 shrink-0 text-brand" /> {t.downloadForm.unsafePathNotice}
            </p>
          </section>

          <PanelArrow icon={<ArrowRight className="size-6" />} />

          <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
            <PanelTitle step="2" icon={<HardDrive className="size-4" />} title={t.common.local} hint={t.downloadForm.localHint} />
            <div className="flex flex-col gap-2 text-xs font-semibold">
              <label className="block" htmlFor="extract-destination">{t.downloadForm.destinationLabel}</label>
              <div className="flex gap-2">
                <Input id="extract-destination" readOnly value={destinationPath} placeholder={t.downloadForm.destinationPlaceholder} className="min-w-0 flex-1" />
                <Button type="button" variant="outline" onClick={chooseDestination}><FolderOpen className="size-4" /> {t.common.browse}</Button>
              </div>
              {errors.destinationPath ? <span className="block font-normal text-foreground/80">{errors.destinationPath.message}</span> : null}
            </div>
            <label className="flex h-10 items-center gap-2 rounded-xl border border-border bg-field px-3.5 text-xs font-medium">
              <input type="checkbox" className="size-4 accent-brand" {...register("createSubfolder")} />
              {t.downloadForm.createSubfolder}
            </label>
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/60 bg-muted/60 px-3.5 py-2.5 text-[11px] text-muted-foreground">
              <Archive className="size-3.5 shrink-0 text-brand" />
              <span className="min-w-0 flex-1 truncate">
                {sevenZip === null
                  ? t.downloadForm.checkingSevenZip
                  : sevenZip.available
                    ? sevenZip.version ?? sevenZip.path ?? t.downloadForm.sevenZipReady
                    : t.downloadForm.sevenZipNotConfigured}
              </span>
              {sevenZip !== null && !sevenZip.available ? (
                <Button type="button" variant="outline" size="sm" className="h-7" onClick={() => setSevenZipDialogOpen(true)}>
                  <Wrench className="size-3" /> {t.downloadForm.setUp}
                </Button>
              ) : null}
            </div>
          </section>
        </PanelFlow>

        {error ? <p role="alert" className="rounded-xl border border-foreground/20 bg-foreground/[0.06] px-3.5 py-2.5 text-xs text-foreground">{error}</p> : null}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>{t.common.cancel}</Button>
          <Button type="submit" disabled={isSubmitting || !isValid || sevenZip?.available !== true}>
            {isSubmitting ? <LoaderCircle className="size-4 animate-spin" /> : <Download className="size-4" />}
            {isSubmitting ? t.downloadForm.validating : t.downloadForm.submit}
          </Button>
        </div>
      </form>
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
