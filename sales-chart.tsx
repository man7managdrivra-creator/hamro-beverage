"use client";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { formatNPR } from "@/lib/utils";

export function SalesChart({ data }: { data: { date: string; revenue: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#103B2A" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#103B2A" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#E9E7E1" />
        <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#171717aa" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: "#171717aa" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
        <Tooltip formatter={(value: number) => formatNPR(value)} contentStyle={{ borderRadius: 8, border: "1px solid #E9E7E1" }} />
        <Area type="monotone" dataKey="revenue" stroke="#103B2A" strokeWidth={2} fill="url(#revenueFill)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
