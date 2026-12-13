import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CircleAlert, Copy, FileText, FolderOpen, HardDrive, Images, LoaderCircle } from "lucide-react";
import { useMemo, useRef, useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { PanelArrow, PanelFlow, PanelTitle } from "@/components/tasks/form-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { findNameProblems, MAX_SELECTED_NAMES, parseSelectedNames, resolveDestinationPreview } from "@/lib/copy-selected";
import { useI18n } from "@/lib/i18n";
import { toErrorMessage } from "@/lib/seven-zip";
import { pickFolder, startCopySelected, type CopyFileFilter } from "@/lib/tauri";
import { useAppStore } from "@/store/app-store";

export interface CopySelectedFormValues {
  sourcePath: string;
  namesText: string;
  /** Empty: a `<source name> - selected` folder inside the source folder. */
  destinationPath: string;
  createSubfolder: boolean;
  includeSubfolders: boolean;
  fileFilter: CopyFileFilter;
}

const emptyValues: CopySelectedFormValues = {
  sourcePath: "",
  namesText: "",
  destinationPath: "",
  createSubfolder: true,
  includeSubfolders: false,
  fileFilter: "raw_and_sidecar",
};

const MAX_INVALID_SHOWN = 3;
const MAX_ENTRY_LENGTH = 40;

function listEntries(entries: string[]): string {
  const shown = entries
    .slice(0, MAX_INVALID_SHOWN)
    .map((entry) => entry.length > MAX_ENTRY_LENGTH ? `${entry.slice(0, MAX_ENTRY_LENGTH)}…` : entry);
  return shown.join(", ") + (entries.length > MAX_INVALID_SHOWN ? ", …" : "");
}

interface NewCopySelectedFormProps {
  onClose: () => void;
  initialValues?: Partial<CopySelectedFormValues>;
}

export function NewCopySelectedForm({ onClose, initialValues }: NewCopySelectedFormProps) {
  const { t } = useI18n();
  const upsertTask = useAppStore((state) => state.upsertTask);
  const setActiveView = useAppStore((state) => state.setActiveView);
  const [error, setError] = useState<string | null>(null);
  const textFileRef = useRef<HTMLInputElement>(null);

  const formSchema = useMemo(
    () =>
      z.object({
        sourcePath: z.string().min(1, t.copySelectedForm.sourceRequired),
        namesText: z.string().superRefine((text, context) => {
          const { names } = parseSelectedNames(text);
          const { invalid, joined } = findNameProblems(text);
          const message = invalid.length
            ? t.copySelectedForm.namesInvalid(listEntries(invalid))
            : joined.length
              ? t.copySelectedForm.namesJoined(listEntries(joined))
              : !names.length
              ? t.copySelectedForm.namesRequired
              : names.length > MAX_SELECTED_NAMES
                ? t.copySelectedForm.tooManyNames(MAX_SELECTED_NAMES.toLocaleString(t.locale))
                : null;
          if (message) context.addIssue({ code: "custom", message });
        }),
        destinationPath: z.string(),
        createSubfolder: z.boolean(),
        includeSubfolders: z.boolean(),
        fileFilter: z.enum(["raw_only", "raw_and_sidecar", "all_matching"]),
      }),
    [t],
  );

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting, isValid } } = useForm<CopySelectedFormValues>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: { ...emptyValues, ...initialValues },
  });
  const sourcePath = watch("sourcePath");
  const namesText = watch("namesText");
  const nameCount = useMemo(() => parseSelectedNames(namesText).names.length, [namesText]);
  const destinationPreview = resolveDestinationPreview(sourcePath, watch("destinationPath"), watch("createSubfolder"));

  async function chooseFolder(field: "sourcePath" | "destinationPath") {
    const folder = await pickFolder();
    if (folder) setValue(field, folder, { shouldValidate: true });
  }

  async function readTextFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setError(null);
    try {
      setValue("namesText", await file.text(), { shouldValidate: true });
    } catch {
      setError(t.copySelectedForm.readFileFailed);
    } finally {
      // Lets the same file be opened again after it was edited.
      input.value = "";
    }
  }

  async function submit(values: CopySelectedFormValues) {
    setError(null);
    try {
      const task = await startCopySelected({
        ...values,
        destinationPath: values.destinationPath || undefined,
      });
      upsertTask(task);
      onClose();
      setActiveView("tasks");
    } catch (reason) {
      setError(toErrorMessage(reason));
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit(submit)}>
      <PanelFlow>
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
          <PanelTitle step="1" icon={<Images className="size-4" />} title={t.copySelectedForm.selectionTitle} hint={t.copySelectedForm.selectionHint} />
          <div className="flex flex-col gap-2 text-xs font-semibold">
            <label className="block" htmlFor="copy-source">{t.copySelectedForm.sourceFolder}</label>
            <div className="flex gap-2">
              <Input id="copy-source" readOnly value={sourcePath} title={sourcePath || undefined} placeholder={t.copySelectedForm.sourcePlaceholder} className="min-w-0 flex-1" />
              <Button type="button" variant="outline" onClick={() => chooseFolder("sourcePath")}><FolderOpen className="size-4" /> {t.common.browse}</Button>
            </div>
            {errors.sourcePath ? <span className="block font-normal text-foreground/80">{errors.sourcePath.message}</span> : null}
          </div>
          <div className="flex flex-col gap-2 text-xs font-semibold">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="copy-names">{t.copySelectedForm.namesLabel}</label>
              <Button type="button" variant="outline" size="sm" className="h-7" onClick={() => textFileRef.current?.click()}>
                <FileText className="size-3" /> {t.copySelectedForm.openTextFile}
              </Button>
              <input ref={textFileRef} type="file" accept=".txt" hidden aria-label={t.copySelectedForm.openTextFile} onChange={readTextFile} />
            </div>
            <textarea
              id="copy-names"
              rows={5}
              spellCheck={false}
              placeholder={t.copySelectedForm.namesPlaceholder}
              aria-invalid={Boolean(errors.namesText)}
              aria-describedby={errors.namesText ? "copy-names-error" : undefined}
              className="w-full resize-y rounded-xl border border-input bg-field px-3.5 py-2.5 text-sm font-normal text-foreground outline-none transition-all placeholder:text-muted-foreground focus-visible:border-foreground/30 focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-foreground/70"
              {...register("namesText")}
            />
            <p className="font-normal text-muted-foreground" aria-live="polite">{t.copySelectedForm.namesCount(nameCount)}</p>
            {errors.namesText ? (
              <p id="copy-names-error" role="alert" className="flex items-start gap-2 rounded-xl border border-foreground/20 bg-foreground/[0.06] px-3.5 py-2.5 font-medium text-foreground">
                <CircleAlert className="mt-0.5 size-3.5 shrink-0" />
                <span className="min-w-0 break-words">{errors.namesText.message}</span>
              </p>
            ) : null}
          </div>
        </section>

        <PanelArrow icon={<ArrowRight className="size-6" />} />

        <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
          <PanelTitle step="2" icon={<HardDrive className="size-4" />} title={t.copySelectedForm.destinationTitle} hint={t.copySelectedForm.destinationHint} />
          <div className="flex flex-col gap-2 text-xs font-semibold">
            <label className="block" htmlFor="copy-destination">{t.copySelectedForm.destinationLabel}</label>
            <div className="flex gap-2">
              <Input id="copy-destination" readOnly value={destinationPreview} title={destinationPreview || undefined} placeholder={t.copySelectedForm.destinationPlaceholder} className="min-w-0 flex-1" />
              <Button type="button" variant="outline" onClick={() => chooseFolder("destinationPath")}><FolderOpen className="size-4" /> {t.common.browse}</Button>
            </div>
          </div>
          <label className="flex min-h-10 flex-wrap items-center gap-x-2 rounded-xl border border-border bg-field px-3.5 py-2 text-xs font-medium">
            <input type="checkbox" className="size-4 accent-brand" aria-describedby="copy-subfolder-hint" {...register("createSubfolder")} />
            {t.copySelectedForm.createSubfolder}
            <span id="copy-subfolder-hint" className="font-normal text-muted-foreground">{t.copySelectedForm.createSubfolderHint}</span>
          </label>
          <label className="flex flex-col gap-2 text-xs font-semibold">
            <span>{t.copySelectedForm.fileFilter}</span>
            <select
              className="h-10 w-full rounded-xl border border-input bg-field px-3 text-sm font-normal text-foreground outline-none transition-all focus-visible:border-foreground/30 focus-visible:ring-2 focus-visible:ring-ring"
              {...register("fileFilter")}
            >
              <option value="raw_and_sidecar">{t.copySelectedForm.filterRawAndSidecar}</option>
              <option value="raw_only">{t.copySelectedForm.filterRawOnly}</option>
              <option value="all_matching">{t.copySelectedForm.filterAllMatching}</option>
            </select>
          </label>
          <label className="flex h-10 items-center gap-2 rounded-xl border border-border bg-field px-3.5 text-xs font-medium">
            <input type="checkbox" className="size-4 accent-brand" {...register("includeSubfolders")} />
            {t.copySelectedForm.includeSubfolders}
          </label>
        </section>
      </PanelFlow>

      {error ? <p role="alert" className="rounded-xl border border-foreground/20 bg-foreground/[0.06] px-3.5 py-2.5 text-xs text-foreground">{error}</p> : null}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>{t.common.cancel}</Button>
        <Button type="submit" disabled={isSubmitting || !isValid}>
          {isSubmitting ? <LoaderCircle className="size-4 animate-spin" /> : <Copy className="size-4" />}
          {isSubmitting ? t.copySelectedForm.starting : t.copySelectedForm.submit}
        </Button>
      </div>
    </form>
  );
}
