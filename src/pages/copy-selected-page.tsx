import { useState } from "react";

import { NewCopySelectedForm } from "@/components/tasks/new-copy-selected-form";
import { TaskCard } from "@/components/tasks/task-card";
import { useI18n } from "@/lib/i18n";
import { useAppStore } from "@/store/app-store";

export function CopySelectedPage() {
  const { t } = useI18n();
  const tasks = useAppStore((state) => state.tasks);
  const [formKey, setFormKey] = useState(0);
  const items = tasks.filter((task) => task.kind === "copy-selected");

  // Unlike the upload and download pages, this form is too tall to stay pinned
  // at the minimum window height, so the whole page scrolls.
  return (
    <div className="flex flex-col gap-6">
      <NewCopySelectedForm key={formKey} onClose={() => setFormKey((key) => key + 1)} />

      <section aria-label={t.copySelectedPage.sectionAria} className="flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-border pb-2">
          <h2 className="text-sm font-semibold">{t.copySelectedPage.heading}</h2>
          <span className="text-xs text-muted-foreground">{items.length}</span>
        </div>
        {items.length ? (
          <div className="grid gap-3 xl:grid-cols-2">
            {items.map((task) => <TaskCard key={task.id} task={task} />)}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-border bg-card/40 px-4 py-8 text-center text-xs text-muted-foreground">
            {t.copySelectedPage.empty}
          </p>
        )}
      </section>
    </div>
  );
}
