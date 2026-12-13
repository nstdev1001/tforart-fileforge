import { ArrowRight, Download, Images, Telescope, UploadCloud } from "lucide-react";

import { TaskCard } from "@/components/tasks/task-card";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { useAppStore } from "@/store/app-store";

const actions = [
  { id: "upload", icon: UploadCloud },
  { id: "download", icon: Download },
  { id: "copy-selected", icon: Images },
  { id: "watchers", icon: Telescope },
] as const;

export function DashboardPage() {
  const { t } = useI18n();
  const tasks = useAppStore((state) => state.tasks);
  const setActiveView = useAppStore((state) => state.setActiveView);

  return (
    <div className="space-y-8">
      <section aria-label={t.dashboard.quickStartAria} className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {actions.map(({ id, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveView(id)}
            className="group flex h-40 flex-col justify-between rounded-2xl border border-border bg-card p-6 text-left transition-all hover:-translate-y-0.5 hover:border-foreground/25 hover:bg-accent"
          >
            <span className="grid size-11 place-items-center rounded-xl border border-brand/20 bg-brand/10 text-brand transition-colors group-hover:border-brand group-hover:bg-brand group-hover:text-brand-foreground">
              <Icon className="size-5" strokeWidth={1.75} />
            </span>
            <span className="flex items-center justify-between text-sm font-semibold text-foreground">
              {t.nav[id]}
              <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-foreground" />
            </span>
          </button>
        ))}
      </section>

      {tasks.length ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">{t.dashboard.recentTasks}</h2>
            <Button variant="ghost" size="sm" onClick={() => setActiveView("tasks")}>
              {t.dashboard.viewAll} <ArrowRight className="size-3.5" />
            </Button>
          </div>
          <div className="grid min-w-0 gap-3 xl:grid-cols-2">
            {tasks.slice(0, 4).map((task) => <TaskCard key={task.id} task={task} />)}
          </div>
        </section>
      ) : null}
    </div>
  );
}
