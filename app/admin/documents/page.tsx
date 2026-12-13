"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { Plus, FileText, Download } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useLanguage } from "@/components/LanguageProvider";
import { useToast } from "@/components/ToastProvider";

type Doc = { id: number; employee_id: number; full_name?: string; title: string; file_name: string; mime_type: string; created_at: string };
type Employee = { id: number; full_name: string };

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AdminDocumentsPage() {
  const { t } = useLanguage();
  const { showToast, confirmDialog } = useToast();
  const [docs, setDocs] = useState<Doc[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [employeeId, setEmployeeId] = useState("");
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const [docRes, empRes] = await Promise.all([fetch("/api/documents"), fetch("/api/employees")]);
    const docsData = (await docRes.json()).documents || [];
    const empData = (await empRes.json()).employees || [];
    const empMap = new Map(empData.map((e: Employee) => [e.id, e.full_name]));
    setDocs(docsData.map((d: Doc) => ({ ...d, full_name: empMap.get(d.employee_id) })));
    setEmployees(empData);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!file) { setError(t("errors.chooseFile")); return; }
    setLoading(true);
    try {
      const fileData = await fileToBase64(file);
      const res = await fetch("/api/documents", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ employeeId, title, fileName: file.name, mimeType: file.type, fileData }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || t("errors.uploadFailed")); setLoading(false); return; }
      setTitle(""); setEmployeeId(""); setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setShowForm(false);
      showToast(t("toast.created"));
      load();
    } finally { setLoading(false); }
  }

  async function downloadDoc(id: number, fileName: string) {
    const res = await fetch(`/api/documents/${id}`);
    const data = await res.json();
    const link = document.createElement("a");
    link.href = `data:${data.document.mime_type};base64,${data.document.file_data}`;
    link.download = fileName;
    link.click();
  }

  async function removeDoc(id: number) {
    const ok = await confirmDialog(t("confirm.deleteDocument"));
    if (!ok) return;
    await fetch(`/api/documents/${id}`, { method: "DELETE" });
    showToast(t("toast.deleted"));
    load();
  }

  return (
    <div>
      <PageHeader
        title={t("documents.title")} subtitle={t("documents.subtitle")}
        action={<button className="btn-primary" onClick={() => setShowForm((s) => !s)}>{!showForm && <Plus size={16} />} {showForm ? t("action.cancel") : t("documents.upload")}</button>}
      />
      {showForm && (
        <form onSubmit={handleUpload} className="card p-5 mb-6 space-y-4">
          {error && <div className="text-sm text-[var(--danger)] bg-[var(--danger-soft)] rounded-md px-3 py-2">{error}</div>}
          <div className="grid-form">
            <div className="space-y-1.5">
              <label className="label">{t("paystubs.employee")}</label>
              <select className="input" required value={employeeId} onChange={(e) => setEmployeeId(e.target.value)}>
                <option value="">—</option>
                {employees.map((emp) => <option key={emp.id} value={emp.id}>{emp.full_name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="label">{t("documents.docTitle")}</label>
              <input className="input" required value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="space-y-1.5 form-wide">
              <label className="label">{t("documents.file")}</label>
              <input ref={fileInputRef} className="input" type="file" required onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary">{loading ? "…" : t("documents.upload")}</button>
        </form>
      )}
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[680px]">
          <thead>
            <tr className="border-b border-[var(--line)] text-left text-[var(--ink-soft)]">
              <th className="px-4 py-3 font-medium">{t("paystubs.employee")}</th>
              <th className="px-4 py-3 font-medium">{t("documents.docTitle")}</th>
              <th className="px-4 py-3 font-medium">{t("documents.uploaded")}</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {docs.map((d) => (
              <tr key={d.id} className="border-b border-[var(--line)] last:border-0">
                <td className="px-4 py-3 font-medium">{d.full_name}</td>
                <td className="px-4 py-3"><div className="flex items-center gap-2"><FileText size={15} className="text-[var(--ink-soft)]" />{d.title}</div></td>
                <td className="px-4 py-3 text-[var(--ink-soft)]">{d.created_at}</td>
                <td className="px-4 py-3 text-right space-x-3 whitespace-nowrap">
                  <button onClick={() => downloadDoc(d.id, d.file_name)} className="text-xs font-medium text-[var(--accent-dark)] hover:underline inline-flex items-center gap-1"><Download size={13} /> {t("action.download")}</button>
                  <button onClick={() => removeDoc(d.id)} className="text-xs font-medium text-[var(--danger)] hover:underline">{t("action.delete")}</button>
                </td>
              </tr>
            ))}
            {docs.length === 0 && <tr><td colSpan={4} className="px-4 py-10 text-center text-[var(--ink-soft)]">{t("documents.empty")}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
