import jsPDF from "jspdf";
import { money } from "@/lib/format";

const pdfMoney = (n: number) => money(n).replace(/[\u00a0\u202f]/g, " ");

type StubData = {
  full_name: string;
  job_title?: string | null;
  period_start: string;
  period_end: string;
  gross_pay: number;
  deductions: number;
  net_pay: number;
  notes?: string | null;
};

export function downloadStubPdf(stub: StubData, companyName: string) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 50;

  doc.setFontSize(20);
  doc.setTextColor(20, 22, 43);
  doc.text(companyName, margin, 60);

  doc.setFontSize(12);
  doc.setTextColor(91, 95, 121);
  doc.text("Gehaltsabrechnung", margin, 82);

  doc.setDrawColor(230, 232, 242);
  doc.line(margin, 100, pageWidth - margin, 100);

  let y = 130;
  const row = (label: string, value: string, bold = false) => {
    doc.setFontSize(11);
    doc.setTextColor(91, 95, 121);
    doc.text(label, margin, y);
    doc.setTextColor(20, 22, 43);
    if (bold) doc.setFont("helvetica", "bold");
    doc.text(value, pageWidth - margin, y, { align: "right" });
    if (bold) doc.setFont("helvetica", "normal");
    y += 26;
  };

  row("Mitarbeiter", stub.full_name);
  if (stub.job_title) row("Position", stub.job_title);
  row("Zeitraum", `${stub.period_start} – ${stub.period_end}`);
  y += 10;
  doc.line(margin, y - 16, pageWidth - margin, y - 16);
  row("Bruttolohn", pdfMoney(stub.gross_pay));
  row("Abzüge", pdfMoney(stub.deductions));
  doc.line(margin, y - 16, pageWidth - margin, y - 16);
  row("Nettolohn", pdfMoney(stub.net_pay), true);

  if (stub.notes) {
    y += 10;
    doc.setFontSize(10);
    doc.setTextColor(148, 152, 176);
    doc.text(`Notizen: ${stub.notes}`, margin, y);
  }

  doc.setFontSize(9);
  doc.setTextColor(148, 152, 176);
  doc.text(`Erstellt am ${new Date().toLocaleDateString("de-DE")}`, margin, 780);

  doc.save(`Gehaltsabrechnung_${stub.full_name.replace(/\s+/g, "_")}_${stub.period_start}.pdf`);
}
