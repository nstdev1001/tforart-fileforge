import { zodResolver } from "@hookform/resolvers/zod";
import { Bell, Check, ExternalLink, FolderCog, Gauge, Globe, Languages, PanelTopClose, Palette, Power, Save, Send, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { GoogleDriveSettings } from "@/components/google/google-drive-settings";
import { SevenZipSettings } from "@/components/settings/seven-zip-settings";
import { StorageCleanupSettings } from "@/components/settings/storage-cleanup-settings";
import { UpdaterSettings } from "@/components/settings/updater-settings";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import {
  getBandwidthPreferences,
  getDesktopPreferences,
  getWorkerPoolConfig,
  openUrl,
  sendTestNotification,
  setBandwidthPreferences,
  setDesktopPreferences,
  setWorkerPoolConfig,
} from "@/lib/tauri";
import { cn } from "@/lib/utils";
import { type Language, type Theme, useAppStore } from "@/store/app-store";

const settingsSchema = z.object({
  concurrentUploads: z.number().int().min(1).max(10),
  temporaryDirectory: z.string().max(500),
  autoStart: z.boolean(),
  closeToTray: z.boolean(),
  notificationsEnabled: z.boolean(),
  maximumBandwidth: z.boolean(),
});

type SettingsForm = z.infer<typeof settingsSchema>;

const languages: Array<{ value: Language; label: string; nativeHint: string }> = [
  { value: "vi", label: "Tiếng Việt", nativeHint: "Vietnamese" },
  { value: "en", label: "English", nativeHint: "Tiếng Anh" },
];

export function SettingsPage() {
  const { language, t } = useI18n();
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [defaultBandwidth, setDefaultBandwidth] = useState({ upload: 10, download: 25 });
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      concurrentUploads: 3,
      temporaryDirectory: "",
      autoStart: false,
      closeToTray: true,
      notificationsEnabled: true,
      maximumBandwidth: true,
    },
  });

  const themes: Array<{ value: Theme; label: string }> = [
    { value: "light", label: t.settingsPage.themeLight },
    { value: "dark", label: t.settingsPage.themeDark },
    { value: "system", label: t.settingsPage.themeSystem },
  ];

  useEffect(() => {
    getWorkerPoolConfig()
      .then((config) => setValue("concurrentUploads", config.concurrentTasks))
      .catch(() => {
        // Browser preview has no native worker pool.
      });
    getDesktopPreferences()
      .then((preferences) => {
        setValue("autoStart", preferences.autoStart);
        setValue("closeToTray", preferences.closeToTray);
        setValue("notificationsEnabled", preferences.notificationsEnabled);
      })
      .catch(() => {
        // Browser preview has no desktop integration plugins.
      });
    getBandwidthPreferences()
      .then((preferences) => {
        setValue("maximumBandwidth", preferences.maximumBandwidth);
        setDefaultBandwidth({
          upload: preferences.defaultUploadMbps,
          download: preferences.defaultDownloadMbps,
        });
      })
      .catch(() => {
        // Browser preview has no native bandwidth manager.
      });
  }, [setValue]);

  const maximumBandwidth = watch("maximumBandwidth");

  async function saveSettings(values: SettingsForm) {
    setSaveError(null);
    try {
      await setWorkerPoolConfig(values.concurrentUploads);
      await setDesktopPreferences({
        autoStart: values.autoStart,
        closeToTray: values.closeToTray,
        notificationsEnabled: values.notificationsEnabled,
      });
      await setBandwidthPreferences(values.maximumBandwidth);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 1800);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : String(error));
    }
  }

  return (
    <form className="mx-auto max-w-4xl space-y-5" onSubmit={handleSubmit(saveSettings)}>
      <GoogleDriveSettings />
      <SevenZipSettings />

      <Card>
        <CardHeader className="flex-row items-start gap-3 border-b border-border/70">
          <Languages className="mt-0.5 size-5 text-brand" />
          <div>
            <CardTitle>{t.settingsPage.languageTitle}</CardTitle>
            <CardDescription>{t.settingsPage.languageDescription}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 pt-5">
          {languages.map((item) => (
            <button
              type="button"
              key={item.value}
              onClick={() => setLanguage(item.value)}
              className={cn(
                "relative rounded-xl border p-4 text-left transition-colors hover:bg-accent/70",
                language === item.value && "border-brand/50 bg-brand/10 text-foreground",
              )}
            >
              <span className="block text-sm font-medium">{item.label}</span>
              <span className="mt-0.5 block text-[11px] text-muted-foreground">{item.nativeHint}</span>
              {language === item.value ? <Check className="absolute right-3 top-3 size-4 text-brand" /> : null}
            </button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-start gap-3 border-b border-border/70">
          <Palette className="mt-0.5 size-5 text-brand" />
          <div>
            <CardTitle>{t.settingsPage.appearanceTitle}</CardTitle>
            <CardDescription>{t.settingsPage.appearanceDescription}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-3 pt-5">
          {themes.map((item) => (
            <button type="button" key={item.value} onClick={() => setTheme(item.value)} className={cn("relative rounded-xl border p-4 text-left text-sm font-medium transition-colors hover:bg-accent/70", theme === item.value && "border-brand/50 bg-brand/10 text-foreground")}>
              {item.label}
              {theme === item.value ? <Check className="absolute right-3 top-3 size-4 text-brand" /> : null}
            </button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-start gap-3 border-b border-border/70">
          <SlidersHorizontal className="mt-0.5 size-5 text-brand" />
          <div>
            <CardTitle>{t.settingsPage.taskEngineTitle}</CardTitle>
            <CardDescription>{t.settingsPage.taskEngineDescription}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="grid gap-5 pt-5 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-xs font-semibold">
            <span className="block">{t.settingsPage.concurrentUploads}</span>
            <Input type="number" min={1} max={10} {...register("concurrentUploads", { valueAsNumber: true })} />
            {errors.concurrentUploads ? <span className="block font-normal text-foreground/80">{t.settingsPage.concurrentUploadsError}</span> : null}
          </label>
          <label className="flex flex-col gap-2 text-xs font-semibold">
            <span className="flex items-center gap-1.5"><FolderCog className="size-3.5" /> {t.settingsPage.temporaryDirectory}</span>
            <Input placeholder={t.settingsPage.temporaryDirectoryPlaceholder} {...register("temporaryDirectory")} />
          </label>
          <div className="flex items-center gap-4 rounded-xl border border-border/70 p-4 sm:col-span-2">
            <Gauge className="size-5 shrink-0 text-brand" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold">{t.settingsPage.maximumBandwidth}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                {maximumBandwidth
                  ? t.settingsPage.maximumBandwidthOn
                  : t.settingsPage.maximumBandwidthOff(defaultBandwidth.upload, defaultBandwidth.download)}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={maximumBandwidth}
              aria-label={t.settingsPage.maximumBandwidthAria}
              onClick={() => setValue("maximumBandwidth", !maximumBandwidth, { shouldDirty: true })}
              className={cn(
                "relative h-6 w-11 shrink-0 rounded-full border transition-colors",
                maximumBandwidth ? "border-brand bg-brand" : "border-border bg-muted",
              )}
            >
              <span
                className={cn(
                  "absolute left-0.5 top-0.5 size-4.5 rounded-full shadow-xs transition-transform",
                  maximumBandwidth ? "translate-x-5 bg-brand-foreground" : "translate-x-0 bg-foreground/70",
                )}
              />
            </button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-start gap-3 border-b border-border/70">
          <Power className="mt-0.5 size-5 text-brand" />
          <div>
            <CardTitle>{t.settingsPage.desktopTitle}</CardTitle>
            <CardDescription>{t.settingsPage.desktopDescription}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 pt-5">
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border/70 p-4 transition-colors hover:bg-accent/60">
            <input type="checkbox" className="size-4 accent-brand" {...register("autoStart")} />
            <Power className="size-4 text-brand" />
            <span className="flex-1"><span className="block text-xs font-semibold">{t.settingsPage.autoStart}</span><span className="mt-0.5 block text-[11px] text-muted-foreground">{t.settingsPage.autoStartHint}</span></span>
          </label>
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border/70 p-4 transition-colors hover:bg-accent/60">
            <input type="checkbox" className="size-4 accent-brand" {...register("closeToTray")} />
            <PanelTopClose className="size-4 text-brand" />
            <span className="flex-1"><span className="block text-xs font-semibold">{t.settingsPage.closeToTray}</span><span className="mt-0.5 block text-[11px] text-muted-foreground">{t.settingsPage.closeToTrayHint}</span></span>
          </label>
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border/70 p-4 transition-colors hover:bg-accent/60">
            <input type="checkbox" className="size-4 accent-brand" {...register("notificationsEnabled")} />
            <Bell className="size-4 text-brand" />
            <span className="flex-1"><span className="block text-xs font-semibold">{t.settingsPage.notifications}</span><span className="mt-0.5 block text-[11px] text-muted-foreground">{t.settingsPage.notificationsHint}</span></span>
            <Button type="button" variant="outline" size="sm" onClick={(event) => { event.preventDefault(); event.stopPropagation(); sendTestNotification().catch((error) => setSaveError(String(error))); }}><Send className="size-3" /> {t.settingsPage.test}</Button>
          </label>
        </CardContent>
      </Card>

      <StorageCleanupSettings />

      <UpdaterSettings />

      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <a
          href="https://fileforge.tforart.vn/"
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            e.preventDefault();
            void openUrl("https://fileforge.tforart.vn/");
          }}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-brand"
        >
          <Globe className="size-3.5" />
          <span>{t.settingsPage.website} <strong className="font-semibold text-foreground">https://fileforge.tforart.vn/</strong></span>
          <ExternalLink className="size-3 opacity-70" />
        </a>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {saveError ? <p className="mr-auto self-center text-xs text-foreground/85">{saveError}</p> : null}
          <Button type="submit" disabled={isSubmitting}>
            {saved ? <Check className="size-4" /> : <Save className="size-4" />}
            {isSubmitting ? t.settingsPage.saving : saved ? t.settingsPage.saved : t.settingsPage.saveChanges}
          </Button>
        </div>
      </div>
    </form>
  );
}
