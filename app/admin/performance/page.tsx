"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Star as StarIcon } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import StarRating from "@/components/StarRating";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";

type Review = { id: number; full_name: string; review_period: string; rating: number; strengths: string | null; improvements: string | null; reviewer_name: string | null };
type Employee = { id: number; full_name: string };
const emptyForm = { employeeId: "", reviewPeriod: "", rating: "5", strengths: "", improvements: "", reviewerName: "" };

export default function AdminPerformancePage() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const [revRes, empRes] = await Promise.all([fetch("/api/performance"), fetch("/api/employees")]);
    setReviews((await revRes.json()).reviews || []);
    setEmployees((await empRes.json()).employees || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/performance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, rating: Number(form.rating) }) });
    const data = await res.json();
    if (!res.ok) { setError(data.error || t("errors.couldNotCreateReview")); return; }
    setForm(emptyForm); setShowForm(false);
    showToast(t("toast.created"));
    load();
  }

  return (
    <div>
      <PageHeader
        title={t("performance.title")} subtitle={t("performance.subtitle")}
        action={<button className="btn-primary" onClick={() => setShowForm((s) => !s)}>{!showForm && <Plus size={16} />} {showForm ? t("action.cancel") : t("performance.new")}</button>}
      />
      {showForm && (
        <form onSubmit={handleAdd} className="card p-5 mb-6 space-y-4">
          {error && <div className="text-sm text-[var(--danger)] bg-[var(--danger-soft)] rounded-md px-3 py-2">{error}</div>}
          <div className="grid-form">
            <div className="space-y-1.5 form-wide">
              <label className="label">{t("paystubs.employee")}</label>
              <select className="input" required value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}>
                <option value="">—</option>
                {employees.map((emp) => <option key={emp.id} value={emp.id}>{emp.full_name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("performance.period")}</label>
              <input className="input" required placeholder="Q3 2026" value={form.reviewPeriod} onChange={(e) => setForm({ ...form, reviewPeriod: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("performance.rating")}</label>
              <select className="input" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div className="space-y-1.5 form-wide">
              <label className="label">{t("performance.strengths")}</label>
              <textarea className="input" rows={2} value={form.strengths} onChange={(e) => setForm({ ...form, strengths: e.target.value })} />
            </div>
            <div className="space-y-1.5 form-wide">
              <label className="label">{t("performance.improvements")}</label>
              <textarea className="input" rows={2} value={form.improvements} onChange={(e) => setForm({ ...form, improvements: e.target.value })} />
            </div>
            <div className="space-y-1.5 form-wide">
              <label className="label">{t("performance.reviewer")}</label>
              <input className="input" value={form.reviewerName} onChange={(e) => setForm({ ...form, reviewerName: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn-primary">{t("action.save")}</button>
        </form>
      )}
      <div className="space-y-3">
        {reviews.map((r) => (
          <div key={r.id} className="card p-5">
            <div className="flex items-start justify-between mb-2">
              <div><p className="font-medium">{r.full_name}</p><p className="text-xs text-[var(--ink-soft)]">{r.review_period}</p></div>
              <StarRating rating={r.rating} />
            </div>
            {r.strengths && <p className="text-sm mt-2"><span className="font-medium">{t("performance.strengths")}: </span>{r.strengths}</p>}
            {r.improvements && <p className="text-sm mt-1"><span className="font-medium">{t("performance.improvements")}: </span>{r.improvements}</p>}
            {r.reviewer_name && <p className="text-xs text-[var(--ink-soft)] mt-2">{r.reviewer_name}</p>}
          </div>
        ))}
        {reviews.length === 0 && <div className="card p-10 text-center text-[var(--ink-soft)] text-sm"><StarIcon className="mx-auto mb-2" size={22} />{t("performance.empty")}</div>}
      </div>
    </div>
  );
}
