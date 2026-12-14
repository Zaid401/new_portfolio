"use client";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  Legend,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
export default function Daily({
  rows,
}: {
  rows: { day: string; visitors: number; views: number }[];
}) {
  return (
    <div className="h-56 min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows}>
          <Legend />
          <CartesianGrid
            vertical={false}
            stroke="var(--color-separator-border)"
          />
          <XAxis
            dataKey="day"
            tickFormatter={(day) => day.slice(5)}
            tickLine={false}
            axisLine={false}
            minTickGap={20}
          />
          <YAxis
            allowDecimals={false}
            width={32}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              background: "var(--color-background-primary-default)",
              borderRadius: 12,
            }}
          />
          <Bar
            name="Views"
            dataKey="views"
            fill="var(--color-chart-2)"
            radius={[5, 5, 0, 0]}
          />
          <Bar
            name="Visitors"
            dataKey="visitors"
            fill="var(--color-chart-1)"
            radius={[5, 5, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
