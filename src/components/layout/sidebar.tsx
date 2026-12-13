import {
  ClipboardList,
  Download,
  History,
  Images,
  LayoutDashboard,
  Settings,
  Telescope,
  UploadCloud,
} from "lucide-react";
import { useEffect } from "react";

import { BrandMark } from "@/components/brand-mark";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { type AppView, useAppStore } from "@/store/app-store";

const COMPACT_SIDEBAR_MEDIA_QUERY = "(max-width: 1023px)";

type NavItem = {
  id: AppView;
  icon: typeof LayoutDashboard;
};

const primaryNavigation: NavItem[] = [
  { id: "dashboard", icon: LayoutDashboard },
  { id: "upload", icon: UploadCloud },
  { id: "download", icon: Download },
  { id: "copy-selected", icon: Images },
  { id: "watchers", icon: Telescope },
  { id: "tasks", icon: ClipboardList },
  { id: "history", icon: History },
];

const bottomNavigation: NavItem[] = [
  { id: "settings", icon: Settings },
];

export function Sidebar() {
  const { t } = useI18n();
  const activeView = useAppStore((state) => state.activeView);
  const setActiveView = useAppStore((state) => state.setActiveView);
  const collapsed = useAppStore((state) => state.sidebarCollapsed);
  const setSidebarCollapsed = useAppStore((state) => state.setSidebarCollapsed);
  const toggleSidebar = useAppStore((state) => state.toggleSidebar);

  useEffect(() => {
    const media = window.matchMedia(COMPACT_SIDEBAR_MEDIA_QUERY);
    setSidebarCollapsed(media.matches);

    function handleChange(event: MediaQueryListEvent) {
      setSidebarCollapsed(event.matches);
    }

    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, [setSidebarCollapsed]);

  function renderNavItem({ id, icon: Icon }: NavItem) {
    const active = id === activeView;
    const label = t.nav[id];
    return (
      <button
        key={id}
        type="button"
        aria-current={active ? "page" : undefined}
        aria-label={collapsed ? label : undefined}
        title={collapsed ? label : undefined}
        onClick={() => setActiveView(id)}
        className={cn(
          "group flex h-10 w-full items-center gap-3 overflow-hidden rounded-xl pl-[15px] pr-3 text-sm font-medium text-muted-foreground transition-colors",
          "hover:bg-accent/70 hover:text-foreground",
          active && "bg-accent text-foreground shadow-xs dark:shadow-none",
        )}
      >
        <Icon className="size-[18px] shrink-0" strokeWidth={active ? 2.2 : 1.75} />
        <span
          aria-hidden={collapsed}
          className={cn(
            "whitespace-nowrap transition-opacity duration-200",
            collapsed ? "pointer-events-none opacity-0" : "opacity-100",
          )}
        >
          {label}
        </span>
      </button>
    );
  }

  return (
    <aside
      className={cn(
        "relative flex h-full shrink-0 flex-col overflow-hidden border-r border-border bg-sidebar px-3 py-4 transition-[width] duration-200 ease-out",
        collapsed ? "w-[72px]" : "w-[232px]",
      )}
    >
      <button
        type="button"
        aria-label={collapsed ? t.nav.expandSidebar : t.nav.collapseSidebar}
        aria-expanded={!collapsed}
        title={collapsed ? t.nav.expandSidebar : t.nav.collapseSidebar}
        onClick={toggleSidebar}
        className="mb-6 flex w-full items-center overflow-hidden rounded-xl py-1 pl-2 pr-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <BrandMark compact={collapsed} />
      </button>

      <nav aria-label={t.nav.primaryAria} className="flex flex-1 flex-col gap-1">
        {primaryNavigation.map(renderNavItem)}

        <div className="mt-auto flex flex-col gap-1 pt-4">
          {bottomNavigation.map(renderNavItem)}
        </div>
      </nav>
    </aside>
  );
}
