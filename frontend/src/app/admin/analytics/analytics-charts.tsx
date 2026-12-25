"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";

interface AnalyticsChartsProps {
  monthlyData: {
    label: string;
    submitted: number;
  }[];
  statusData: {
    name: string;
    count: number;
  }[];
  categoryData: [string, number][];
  severityData: {
    name: string;
    count: number;
  }[];
}

const STATUS_COLORS: Record<string, string> = {
  Pending: "#eab308",
  Verified: "#3b82f6",
  "In Progress": "#8b5cf6",
  Resolved: "#16a34a",
  Rejected: "#ef4444",
};

const SEVERITY_COLORS: Record<string, string> = {
  Critical: "#dc2626",
  High: "#f97316",
  Medium: "#eab308",
  Low: "#16a34a",
};

export default function AnalyticsCharts({
  monthlyData,
  statusData,
  categoryData,
  severityData,
}: AnalyticsChartsProps) {
  const categoryChartData = categoryData.map(([name, count]) => ({
    name,
    count,
  }));

  return (
    <div className="mt-10 space-y-8">

      {/* Monthly Complaint Trends */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-slate-900">
          Monthly Complaint Trends
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Complaint submissions over the last six calendar months.
        </p>

        <div className="mt-6 h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="submitted"
                name="Complaints"
                stroke="#2563eb"
                strokeWidth={3}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Status and Severity Charts */}
      <section className="grid gap-6 lg:grid-cols-2">

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-extrabold text-slate-900">
            Complaint Status Distribution
          </h2>

          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label={({ name, percent }) =>
                    `${name}: ${((percent ?? 0) * 100).toFixed(0)}%`
                  }
                >
                  {statusData.map((item) => (
                    <Cell
                      key={item.name}
                      fill={STATUS_COLORS[item.name] ?? "#64748b"}
                    />
                  ))}
                </Pie>

                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-extrabold text-slate-900">
            Severity Distribution
          </h2>

          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityData}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {severityData.map((item) => (
                    <Cell
                      key={item.name}
                      fill={SEVERITY_COLORS[item.name] ?? "#64748b"}
                    />
                  ))}
                </Pie>

                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </section>

      {/* Category Analysis */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-slate-900">
          Category-wise Complaint Analytics
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Compare the number of complaints reported in each category.
        </p>

        <div className="mt-6 h-96">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={categoryChartData}
              margin={{ top: 10, right: 20, left: 0, bottom: 50 }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="name"
                angle={-25}
                textAnchor="end"
                interval={0}
                height={80}
                fontSize={11}
              />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Bar
                dataKey="count"
                name="Complaints"
                fill="#2563eb"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

    </div>
  );
}