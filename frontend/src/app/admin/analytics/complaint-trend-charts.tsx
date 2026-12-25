"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

interface ComplaintTrendChartsProps {
  dailyData: {
    date: string;
    total: number;
  }[];
  categoryData: {
    category: string;
    total: number;
  }[];
}

export default function ComplaintTrendCharts({
  dailyData,
  categoryData,
}: ComplaintTrendChartsProps) {
  const totalComplaints = categoryData.reduce(
    (sum, item) => sum + item.total,
    0
  );

  const topCategory = [...categoryData].sort(
    (a, b) => b.total - a.total
  )[0];

  return (
    <section className="mt-10 space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-blue-700">
          Predictive Intelligence
        </p>

        <h2 className="mt-2 text-2xl font-bold text-slate-900">
          Complaint Trends & Analytics
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Analyze daily complaint activity and identify frequently
          reported civic issues.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Total Analyzed Complaints
          </p>
          <p className="mt-2 text-3xl font-bold text-blue-700">
            {totalComplaints}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Most Reported Category
          </p>
          <p className="mt-2 text-xl font-bold text-orange-600">
            {topCategory?.category ?? "N/A"}
          </p>
        </div>
      </div>

      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <h3 className="mb-5 text-lg font-bold text-slate-900">
          Daily Complaint Trends
        </h3>

        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />

              <Line
                type="monotone"
                dataKey="total"
                name="Complaints"
                stroke="#2563eb"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <h3 className="mb-5 text-lg font-bold text-slate-900">
          Category-wise Complaint Distribution
        </h3>

        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis allowDecimals={false} />
              <Tooltip />

              <Bar
                dataKey="total"
                name="Complaints"
                fill="#2563eb"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border border-orange-200 bg-orange-50 p-5">
        <h3 className="font-bold text-orange-800">
          Predictive Forecast Status
        </h3>

        <p className="mt-2 text-sm text-orange-700">
          Forecasting is currently unavailable because the system
          needs more historical complaint data. Trend analysis
          is active.
        </p>

        <p className="mt-2 text-xs text-orange-600">
          Predictions will be enabled after sufficient historical
          data has been collected and validated.
        </p>
      </div>
    </section>
  );
}