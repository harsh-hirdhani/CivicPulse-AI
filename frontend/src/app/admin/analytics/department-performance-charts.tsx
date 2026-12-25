"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

export interface DepartmentPerformance {
  id: string;
  name: string;
  total: number;
  resolved: number;
  pending: number;
  resolutionRate: number;
  averageResolutionHours: number | null;
}

export default function DepartmentPerformanceCharts({
  departments,
}: {
  departments: DepartmentPerformance[];
}) {
  const totalComplaints = departments.reduce(
    (sum, item) => sum + item.total,
    0
  );

  const totalResolved = departments.reduce(
    (sum, item) => sum + item.resolved,
    0
  );

  const totalPending = departments.reduce(
    (sum, item) => sum + item.pending,
    0
  );

  const departmentsWithData = departments.filter(
    (item) => item.total > 0
  );

  const averageResolution =
    departmentsWithData.filter(
      (item) => item.averageResolutionHours !== null
    );

  const overallAverage =
    averageResolution.length > 0
      ? averageResolution.reduce(
          (sum, item) => sum + (item.averageResolutionHours ?? 0),
          0
        ) / averageResolution.length
      : null;

  return (
    <section className="mt-10 space-y-8">

      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-blue-700">
          Department Intelligence
        </p>

        <h2 className="mt-2 text-2xl font-bold text-slate-900">
          Department Performance Analytics
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Monitor complaint resolution, workload and departmental
          efficiency.
        </p>
      </div>

      {/* Summary Cards */}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

        <SummaryCard
          title="Total Complaints"
          value={totalComplaints}
          color="text-blue-700"
        />

        <SummaryCard
          title="Resolved Complaints"
          value={totalResolved}
          color="text-green-700"
        />

        <SummaryCard
          title="Pending Workload"
          value={totalPending}
          color="text-orange-600"
        />

        <SummaryCard
          title="Average Resolution"
          value={
            overallAverage !== null
              ? `${overallAverage.toFixed(2)} hrs`
              : "N/A"
          }
          color="text-purple-700"
        />

      </div>

      {/* Department Comparison */}

      <div className="rounded-xl border bg-white p-5 shadow-sm">

        <h3 className="mb-5 text-lg font-bold text-slate-900">
          Department Complaint Comparison
        </h3>

        <div className="h-[350px]">

          <ResponsiveContainer width="100%" height="100%">

            <BarChart
              data={departments}
              margin={{
                top: 10,
                right: 20,
                left: 0,
                bottom: 55,
              }}
            >

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="name"
                angle={-20}
                textAnchor="end"
                interval={0}
                height={80}
                tick={{ fontSize: 10 }}
              />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Legend />

              <Bar
                dataKey="total"
                name="Total Complaints"
                fill="#2563eb"
                radius={[5, 5, 0, 0]}
              />

              <Bar
                dataKey="resolved"
                name="Resolved"
                fill="#16a34a"
                radius={[5, 5, 0, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>
      </div>

      {/* Pending Workload */}

      <div className="rounded-xl border bg-white p-5 shadow-sm">

        <h3 className="mb-5 text-lg font-bold text-slate-900">
          Department Pending Workload
        </h3>

        <div className="h-[300px]">

          <ResponsiveContainer width="100%" height="100%">

            <BarChart data={departments}>

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="name"
                tick={{ fontSize: 10 }}
                angle={-15}
                textAnchor="end"
                height={75}
              />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Bar
                dataKey="pending"
                name="Pending Complaints"
                fill="#f97316"
                radius={[5, 5, 0, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>
      </div>

      {/* Performance Table */}

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

        <div className="border-b p-5">

          <h3 className="text-lg font-bold text-slate-900">
            Department Performance Report
          </h3>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-600">

              <tr>
                <th className="p-4">Department</th>
                <th className="p-4">Total</th>
                <th className="p-4">Resolved</th>
                <th className="p-4">Pending</th>
                <th className="p-4">Resolution Rate</th>
                <th className="p-4">Avg. Resolution</th>
              </tr>

            </thead>

            <tbody>

              {departments.map((department) => (

                <tr
                  key={department.id}
                  className="border-t hover:bg-slate-50"
                >

                  <td className="p-4 font-semibold text-slate-800">
                    {department.name}
                  </td>

                  <td className="p-4">
                    {department.total}
                  </td>

                  <td className="p-4 font-semibold text-green-700">
                    {department.resolved}
                  </td>

                  <td className="p-4 font-semibold text-orange-600">
                    {department.pending}
                  </td>

                  <td className="p-4">
                    {department.total > 0
                      ? `${department.resolutionRate}%`
                      : "N/A"}
                  </td>

                  <td className="p-4">
                    {department.averageResolutionHours !== null
                      ? `${department.averageResolutionHours.toFixed(2)} hours`
                      : "N/A"}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>

      {departments.length === 0 && (
        <p className="rounded-xl border bg-white p-5 text-center text-slate-500">
          No department records available.
        </p>
      )}

    </section>
  );
}

function SummaryCard({
  title,
  value,
  color,
}: {
  title: string;
  value: string | number;
  color: string;
}) {
  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">

      <p className="text-sm text-slate-500">
        {title}
      </p>

      <p className={`mt-2 text-3xl font-bold ${color}`}>
        {value}
      </p>

    </div>
  );
}