"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { money } from "@/lib/format";

export default function PayrollTrendChart({ data }: { data: { month: string; net: number }[] }) {
  if (data.length === 0) {
    return (
      <div className="h-56 flex items-center justify-center text-sm text-[var(--ink-soft)]">
        No pay stub data yet.
      </div>
    );
  }
  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#dce4e6" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#4b6068" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#4b6068" }} axisLine={false} tickLine={false} />
          <Tooltip
            formatter={(value: unknown) => [money(Number(value)), "Nettolohn"]}
            contentStyle={{ borderRadius: 10, border: "1px solid #dce4e6", fontSize: 13 }}
          />
          <Bar dataKey="net" fill="#0e7c86" radius={[4, 4, 0, 0]} maxBarSize={56} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
