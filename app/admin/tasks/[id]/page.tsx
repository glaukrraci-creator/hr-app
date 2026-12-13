"use client";

import { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import { ArrowLeft, Trash2, Send } from "lucide-react";
import { TaskStatusBadge, PriorityBadge } from "@/components/TaskBadges";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";
import { useRouter } from "next/navigation";

type Task = { id: number; full_name: string; title: string; description: string | null; due_date: string | null; priority: string; status: string; created_at: string; accepted_at: string | null; started_at: string | null; completed_at: string | null };
type Comment = { id: number; author: string; author_role: string; message: string; created_at: string };
type ChecklistItem = { id: number; text: string; done: number };

export default function AdminTaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useLanguage();
  const { showToast, confirmDialog } = useToast();
  const router = useRouter();
  const [task, setTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/tasks/${id}`);
    const data = await res.json();
    setTask(data.task); setComments(data.comments || []); setChecklist(data.checklist || []);
  }, [id]);
  useEffect(() => { load(); }, [load]);

  async function sendComment(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    await fetch(`/api/tasks/${id}/comments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message }) });
    setMessage("");
    load();
  }

  async function removeTask() {
    const ok = await confirmDialog(t("confirm.deleteTask"));
    if (!ok) return;
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    showToast(t("toast.deleted"));
    router.push("/admin/tasks");
  }

  if (!task) return null;

  return (
    <div>
      <Link href="/admin/tasks" className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-soft)] hover:text-[var(--ink)] mb-4"><ArrowLeft size={15} /> {t("action.back")}</Link>
      <div className="card p-6 mb-5">
        <div className="flex items-start justify-between mb-3">
          <div><h1 className="text-lg font-semibold">{task.title}</h1><p className="text-sm text-[var(--ink-soft)] mt-0.5">{task.full_name}</p></div>
          <button onClick={removeTask} className="text-[var(--danger)]"><Trash2 size={17} /></button>
        </div>
        <div className="flex items-center gap-2 mb-4">
          <TaskStatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
          {task.due_date && <span className="text-xs text-[var(--ink-soft)]">{t("tasks.due")}: {task.due_date}</span>}
        </div>
        <p className="text-sm text-[var(--ink)]">{task.description || t("tasks.noDescription")}</p>
        {checklist.length > 0 && (
          <div className="mt-4 pt-4 border-t border-[var(--line)] space-y-1.5">
            {checklist.map((item) => (
              <div key={item.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={!!item.done} readOnly className="accent-[var(--accent)]" />
                <span className={item.done ? "line-through text-[var(--ink-faint)]" : ""}>{item.text}</span>
              </div>
            ))}
          </div>
        )}
        <div className="mt-4 pt-4 border-t border-[var(--line)]">
          <p className="label mb-2">{t("tasks.timeline")}</p>
          <div className="space-y-1 text-xs text-[var(--ink-soft)]">
            <p>{t("tasks.created")}: {task.created_at}</p>
            {task.accepted_at && <p>{t("tasks.accepted")}: {task.accepted_at}</p>}
            {task.started_at && <p>{t("tasks.started")}: {task.started_at}</p>}
            {task.completed_at && <p>{t("tasks.completed")}: {task.completed_at}</p>}
          </div>
        </div>
      </div>
      <div className="card p-5">
        <p className="text-sm font-semibold mb-3">{t("tasks.comments")}</p>
        <div className="space-y-3 mb-4">
          {comments.map((c) => (
            <div key={c.id} className="text-sm">
              <p className="font-medium">{c.author} <span className="text-xs text-[var(--ink-faint)] font-normal">· {c.created_at}</span></p>
              <p className="text-[var(--ink-soft)]">{c.message}</p>
            </div>
          ))}
          {comments.length === 0 && <p className="text-sm text-[var(--ink-soft)]">{t("tasks.noComments")}</p>}
        </div>
        <form onSubmit={sendComment} className="flex gap-2">
          <input className="input" placeholder={t("tasks.addComment")} value={message} onChange={(e) => setMessage(e.target.value)} />
          <button type="submit" className="btn-primary shrink-0"><Send size={15} /></button>
        </form>
      </div>
    </div>
  );
}
