import { Moon, Sparkles, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { useAppStore } from "@/store/app-store";
import { useUpdaterStore } from "@/store/updater-store";

export function Topbar() {
  const { t } = useI18n();
  const activeView = useAppStore((state) => state.activeView);
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const status = useUpdaterStore((state) => state.status);
  const updateInfo = useUpdaterStore((state) => state.updateInfo);
  const setModalOpen = useUpdaterStore((state) => state.setModalOpen);
  const current = t.views[activeView];

  const hasUpdate = (status === "available" || status === "downloaded") && Boolean(updateInfo);

  const isDark =
    theme === "dark" ||
    (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);

  return (
    <header className="flex h-[72px] shrink-0 items-center justify-between gap-5 border-b border-border/70 px-7" data-tauri-drag-region>
      <div className="min-w-0" data-tauri-drag-region>
        <h1 className="truncate text-xl font-semibold tracking-tight">{current.title}</h1>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{current.subtitle}</p>
      </div>

      <div className="flex items-center gap-2" data-tauri-drag-region="false">
        {hasUpdate && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setModalOpen(true)}
            className="h-9 gap-1.5 rounded-xl border-brand/30 bg-brand/12 text-xs font-medium text-brand hover:bg-brand/20 hover:text-brand"
          >
            <Sparkles className="size-3.5" />
            <span className="hidden sm:inline">{t.topbar.newVersion}</span> {updateInfo?.version}
          </Button>
        )}
        <Button
          variant="outline"
          size="icon"
          className="size-9 rounded-xl"
          aria-label={isDark ? t.topbar.useLightTheme : t.topbar.useDarkTheme}
          onClick={() => setTheme(isDark ? "light" : "dark")}
        >
          {isDark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
        </Button>
      </div>
    </header>
  );
}
