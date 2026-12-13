"use client";

import { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import { ArrowLeft, Send, Check, X as XIcon, Play, Flag } from "lucide-react";
import { TaskStatusBadge, PriorityBadge } from "@/components/TaskBadges";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";

type Task = { id: number; title: string; description: string | null; due_date: string | null; priority: string; status: string; created_at: string; accepted_at: string | null; started_at: string | null; completed_at: string | null };
type Comment = { id: number; author: string; author_role: string; message: string; created_at: string };
type ChecklistItem = { id: number; text: string; done: number };

export default function WorkerTaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [task, setTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/tasks/${id}`);
    const data = await res.json();
    setTask(data.task); setComments(data.comments || []); setChecklist(data.checklist || []);
  }, [id]);
  useEffect(() => { load(); }, [load]);

  async function runAction(action: string) {
    setLoading(true);
    const res = await fetch(`/api/tasks/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
    setLoading(false);
    if (res.ok) showToast(t("toast.updated"));
    load();
  }

  async function toggleChecklistItem(itemId: number, done: boolean) {
    setChecklist((prev) => prev.map((c) => (c.id === itemId ? { ...c, done: done ? 1 : 0 } : c)));
    await fetch(`/api/tasks/${id}/checklist`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ itemId, done }) });
  }

  async function sendComment(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    await fetch(`/api/tasks/${id}/comments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message }) });
    setMessage("");
    load();
  }

  if (!task) return null;

  return (
    <div>
      <Link href="/worker/tasks" className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-soft)] hover:text-[var(--ink)] mb-4"><ArrowLeft size={15} /> {t("action.back")}</Link>
      <div className="card p-6 mb-5">
        <h1 className="text-lg font-semibold mb-1">{task.title}</h1>
        <div className="flex items-center gap-2 mb-4">
          <TaskStatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
          {task.due_date && <span className="text-xs text-[var(--ink-soft)]">{t("tasks.due")}: {task.due_date}</span>}
        </div>
        <p className="text-sm text-[var(--ink)] mb-4">{task.description || t("tasks.noDescription")}</p>
        {checklist.length > 0 && (
          <div className="mb-4 pt-4 border-t border-[var(--line)] space-y-1.5">
            {checklist.map((item) => (
              <label key={item.id} className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={!!item.done} onChange={(e) => toggleChecklistItem(item.id, e.target.checked)} className="accent-[var(--accent)]" />
                <span className={item.done ? "line-through text-[var(--ink-faint)]" : ""}>{item.text}</span>
              </label>
            ))}
          </div>
        )}
        <div className="flex gap-2 pt-2">
          {task.status === "pending" && (
            <>
              <button disabled={loading} onClick={() => runAction("accept")} className="btn-primary"><Check size={16} /> {t("action.accept")}</button>
              <button disabled={loading} onClick={() => runAction("reject")} className="btn-secondary text-[var(--danger)]"><XIcon size={16} /> {t("action.reject")}</button>
            </>
          )}
          {task.status === "accepted" && <button disabled={loading} onClick={() => runAction("start")} className="btn-primary"><Play size={16} /> {t("action.start")}</button>}
          {task.status === "in_progress" && <button disabled={loading} onClick={() => runAction("finish")} className="btn-primary"><Flag size={16} /> {t("action.finish")}</button>}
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
