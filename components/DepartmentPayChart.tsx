"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { money } from "@/lib/format";

export default function DepartmentPayChart({ data }: { data: { department: string; net: number }[] }) {
  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-[var(--ink-soft)]">
        No pay stub data yet.
      </div>
    );
  }
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#dce4e6" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 12, fill: "#4b6068" }} axisLine={false} tickLine={false} />
          <YAxis dataKey="department" type="category" width={110} tick={{ fontSize: 12, fill: "#4b6068" }} axisLine={false} tickLine={false} />
          <Tooltip
            formatter={(value: unknown) => [money(Number(value)), "Nettolohn"]}
            contentStyle={{ borderRadius: 10, border: "1px solid #dce4e6", fontSize: 13 }}
          />
          <Bar dataKey="net" fill="#14505e" radius={[0, 4, 4, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
