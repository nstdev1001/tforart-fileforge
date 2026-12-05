import { zodResolver } from "@hookform/resolvers/zod";
import { Archive, ArrowRight, Cloud, Download, FolderOpen, HardDrive, LoaderCircle, ShieldCheck, Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { PanelArrow, PanelFlow, PanelTitle } from "@/components/tasks/form-panel";
import { Input } from "@/components/ui/input";
import { SevenZipSetupDialog } from "@/components/settings/seven-zip-setup-dialog";
import { isMissingSevenZipError, toErrorMessage, unavailableSevenZipStatus } from "@/lib/seven-zip";
import { getSevenZipStatus, pickFolder, startDownloadExtract, type SevenZipStatus } from "@/lib/tauri";
import { useAppStore } from "@/store/app-store";

const formSchema = z.object({
  driveLinkOrId: z.string().min(10, "Enter a Google Drive ZIP link or file ID."),
  destinationPath: z.string().min(1, "Choose an extraction destination."),
  createSubfolder: z.boolean(),
});

type FormValues = z.infer<typeof formSchema>;

export function NewDownloadExtractForm({ onClose }: { onClose: () => void }) {
  const upsertTask = useAppStore((state) => state.upsertTask);
  const [sevenZip, setSevenZip] = useState<SevenZipStatus | null>(null);
  const [sevenZipDialogOpen, setSevenZipDialogOpen] = useState(false);
  const [sevenZipIssue, setSevenZipIssue] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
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
            <PanelTitle step="1" icon={<Cloud className="size-4" />} title="Google Drive" hint="Paste the link of the ZIP you want to download." />
            <label className="block space-y-2 text-xs font-semibold">
              Google Drive ZIP link or file ID
              <Input placeholder="https://drive.google.com/file/d/.../view" {...register("driveLinkOrId")} />
              {errors.driveLinkOrId ? <span className="block font-normal text-foreground/80">{errors.driveLinkOrId.message}</span> : null}
            </label>
            <p className="flex items-center gap-2 rounded-xl border border-border/60 bg-muted/60 px-3.5 py-2.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="size-3.5 shrink-0 text-brand" /> Unsafe archive paths are rejected before extraction.
            </p>
          </section>

          <PanelArrow icon={<ArrowRight className="size-6" />} />

          <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
            <PanelTitle step="2" icon={<HardDrive className="size-4" />} title="Local" hint="Choose where to extract on this computer." />
            <div className="space-y-2 text-xs font-semibold">
              <label htmlFor="extract-destination">Extraction destination</label>
              <div className="flex gap-2">
                <Input id="extract-destination" readOnly value={destinationPath} placeholder="Choose a local destination folder" className="min-w-0 flex-1" />
                <Button type="button" variant="outline" onClick={chooseDestination}><FolderOpen className="size-4" /> Browse</Button>
              </div>
              {errors.destinationPath ? <span className="block font-normal text-foreground/80">{errors.destinationPath.message}</span> : null}
            </div>
            <label className="flex h-10 items-center gap-2 rounded-xl border border-border bg-field px-3.5 text-xs font-medium">
              <input type="checkbox" className="size-4 accent-brand" {...register("createSubfolder")} />
              Create a new subfolder
            </label>
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/60 bg-muted/60 px-3.5 py-2.5 text-[11px] text-muted-foreground">
              <Archive className="size-3.5 shrink-0 text-brand" />
              <span className="min-w-0 flex-1 truncate">
                {sevenZip === null
                  ? "Checking 7-Zip..."
                  : sevenZip.available
                    ? sevenZip.version ?? sevenZip.path ?? "7-Zip ready"
                    : "7-Zip is not configured"}
              </span>
              {sevenZip !== null && !sevenZip.available ? (
                <Button type="button" variant="outline" size="sm" className="h-7" onClick={() => setSevenZipDialogOpen(true)}>
                  <Wrench className="size-3" /> Set up
                </Button>
              ) : null}
            </div>
          </section>
        </PanelFlow>

        {error ? <p role="alert" className="rounded-xl border border-foreground/20 bg-foreground/[0.06] px-3.5 py-2.5 text-xs text-foreground">{error}</p> : null}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={isSubmitting || !isValid || sevenZip?.available !== true}>
            {isSubmitting ? <LoaderCircle className="size-4 animate-spin" /> : <Download className="size-4" />}
            {isSubmitting ? "Validating..." : "Download & extract"}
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
