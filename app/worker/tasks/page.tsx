"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { ListChecks } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { TaskStatusBadge, PriorityBadge } from "@/components/TaskBadges";
import { useLanguage } from "@/components/LanguageProvider";

type Task = { id: number; title: string; status: string; priority: string; due_date: string | null };

export default function WorkerTasksPage() {
  const { t } = useLanguage();
  const [tasks, setTasks] = useState<Task[]>([]);
  const load = useCallback(async () => {
    const res = await fetch("/api/tasks");
    setTasks((await res.json()).tasks || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <PageHeader title={t("tasks.title")} subtitle={t("tasks.workerSubtitle")} />
      <div className="space-y-2.5">
        {tasks.map((task) => (
          <Link key={task.id} href={`/worker/tasks/${task.id}`} className="card p-4 flex items-center justify-between hover:border-[var(--accent)] transition-colors">
            <div>
              <p className="text-sm font-medium mb-1.5">{task.title}</p>
              <div className="flex items-center gap-1.5">
                <TaskStatusBadge status={task.status} />
                <PriorityBadge priority={task.priority} />
                {task.due_date && <span className="text-xs text-[var(--ink-faint)]">{task.due_date}</span>}
              </div>
            </div>
          </Link>
        ))}
        {tasks.length === 0 && <div className="card p-10 text-center text-[var(--ink-soft)] text-sm"><ListChecks className="mx-auto mb-2" size={22} />{t("tasks.empty")}</div>}
      </div>
    </div>
  );
}
