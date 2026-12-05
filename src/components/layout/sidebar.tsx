import {
  ClipboardList,
  Download,
  History,
  LayoutDashboard,
  Settings,
  Telescope,
  UploadCloud,
} from "lucide-react";
import { useEffect } from "react";

import { BrandMark } from "@/components/brand-mark";
import { cn } from "@/lib/utils";
import { type AppView, useAppStore } from "@/store/app-store";

const COMPACT_SIDEBAR_MEDIA_QUERY = "(max-width: 1023px)";

type NavItem = {
  id: AppView;
  label: string;
  icon: typeof LayoutDashboard;
};

const primaryNavigation: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "upload", label: "Compress & upload", icon: UploadCloud },
  { id: "download", label: "Download & extract", icon: Download },
  { id: "watchers", label: "Track folder", icon: Telescope },
  { id: "tasks", label: "Tasks", icon: ClipboardList },
  { id: "history", label: "History", icon: History },
];

const bottomNavigation: NavItem[] = [
  { id: "settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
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

  function renderNavItem({ id, label, icon: Icon }: NavItem) {
    const active = id === activeView;
    return (
      <button
        key={id}
        aria-current={active ? "page" : undefined}
        aria-label={collapsed ? label : undefined}
        title={collapsed ? label : undefined}
        onClick={() => setActiveView(id)}
        className={cn(
          "group flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors",
          "hover:bg-accent/70 hover:text-foreground",
          active && "bg-accent text-foreground shadow-xs dark:shadow-none",
          collapsed && "justify-center px-0",
        )}
      >
        <Icon className="size-[18px] shrink-0" strokeWidth={active ? 2.2 : 1.75} />
        {!collapsed && <span>{label}</span>}
      </button>
    );
  }

  return (
    <aside
      className={cn(
        "relative flex h-full shrink-0 flex-col border-r border-border bg-sidebar px-3 py-4 transition-[width] duration-200",
        collapsed ? "w-[76px]" : "w-[232px]",
      )}
    >
      <button
        type="button"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-expanded={!collapsed}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        onClick={toggleSidebar}
        className={cn(
          "mb-6 flex w-full items-center rounded-xl p-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          collapsed && "justify-center px-0",
        )}
      >
        <BrandMark compact={collapsed} />
      </button>

      <nav aria-label="Primary navigation" className="flex flex-1 flex-col gap-1">
        {primaryNavigation.map(renderNavItem)}

        <div className="mt-auto flex flex-col gap-1 pt-4">
          {bottomNavigation.map(renderNavItem)}
        </div>
      </nav>
    </aside>
  );
}
