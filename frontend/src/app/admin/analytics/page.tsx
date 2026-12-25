import { redirect } from "next/navigation";
import Link from "next/link";
import AdminNavigation from "../admin-navigation";
import AnalyticsCharts from "./analytics-charts";
import AdminHotspotMap from "./admin-hotspot-map";
import DepartmentPerformanceCharts from "./department-performance-charts";
import ComplaintTrendCharts from "./complaint-trend-charts";
import { createClient } from "../../../lib/supabase/server";

type Complaint = {
  id: string;
  title: string;
  category: string;
  severity: string | null;
  status: string;
  created_at: string;
  latitude: number | null;
  longitude: number | null;
  department_id: string | null;
};

export default async function AdminAnalyticsPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile || profile.role !== "admin") {
    redirect("/login");
  }

  // Fetch complaints
  const { data, error } = await supabase
    .from("issues")
    .select(
      "id, title, category, severity, status, created_at, latitude, longitude, department_id"
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Unable to load analytics data.");
  }

  const complaints = (data ?? []) as Complaint[];
  const total = complaints.length;

  // Geographic complaint data
  const hotspotComplaints = complaints
    .filter(
      (item) =>
        typeof item.latitude === "number" &&
        typeof item.longitude === "number" &&
        Number.isFinite(item.latitude) &&
        Number.isFinite(item.longitude) &&
        item.latitude >= -90 &&
        item.latitude <= 90 &&
        item.longitude >= -180 &&
        item.longitude <= 180
    )
    .map((item) => ({
      id: item.id,
      title: item.title,
      category: item.category,
      status: item.status,
      latitude: item.latitude,
      longitude: item.longitude,
    }));

  // Fetch departments
  const { data: departmentRecords, error: departmentError } =
    await supabase
      .from("departments")
      .select("id, name")
      .order("name");

  if (departmentError) {
    throw new Error("Unable to load departments.");
  }

  // Fetch complaint status history
  const { data: updateRecords, error: updateError } =
    await supabase
      .from("issue_updates")
      .select("issue_id, new_status, created_at");

  if (updateError) {
    throw new Error("Unable to load complaint update history.");
  }

  // Find the first recorded resolution timestamp
  const resolutionTimes = new Map<string, number>();

  for (const update of updateRecords ?? []) {
    if ((update.new_status || "").toLowerCase() !== "resolved") {
      continue;
    }

    const timestamp = new Date(update.created_at).getTime();

    if (!Number.isFinite(timestamp)) continue;

    const previous = resolutionTimes.get(update.issue_id);

    if (previous === undefined || timestamp < previous) {
      resolutionTimes.set(update.issue_id, timestamp);
    }
  }

  // Department performance calculations
  const departmentPerformance = (departmentRecords ?? []).map(
    (department) => {
      const assignedComplaints = complaints.filter(
        (item) => item.department_id === department.id
      );

      const resolvedComplaints = assignedComplaints.filter(
        (item) => item.status?.toLowerCase() === "resolved"
      );

      const pendingComplaints = assignedComplaints.filter(
        (item) =>
          ["pending", "verified", "in_progress"].includes(
            item.status?.toLowerCase()
          )
      );

      const durations = resolvedComplaints
        .map((item) => {
          const resolvedAt = resolutionTimes.get(item.id);

          if (resolvedAt === undefined) return null;

          const createdAt = new Date(item.created_at).getTime();

          if (!Number.isFinite(createdAt) || resolvedAt < createdAt) {
            return null;
          }

          return (resolvedAt - createdAt) / (1000 * 60 * 60);
        })
        .filter((value): value is number => value !== null);

      const averageResolutionHours =
        durations.length > 0
          ? Number(
              (
                durations.reduce((sum, value) => sum + value, 0) /
                durations.length
              ).toFixed(2)
            )
          : null;

      return {
        id: department.id,
        name: department.name,
        total: assignedComplaints.length,
        resolved: resolvedComplaints.length,
        pending: pendingComplaints.length,
        resolutionRate:
          assignedComplaints.length > 0
            ? Math.round(
                (resolvedComplaints.length /
                  assignedComplaints.length) *
                  100
              )
            : 0,
        averageResolutionHours,
      };
    }
  );

  // Overall complaint statistics
  const countStatus = (status: string) =>
    complaints.filter(
      (item) => item.status?.toLowerCase() === status.toLowerCase()
    ).length;

  const resolved = countStatus("resolved");
  const pending = countStatus("pending");
  const verified = countStatus("verified");
  const inProgress = countStatus("in_progress");
  const rejected = countStatus("rejected");

  const active = pending + verified + inProgress;

  const resolutionRate =
    total > 0 ? Math.round((resolved / total) * 100) : 0;

  // Monthly complaint data
  const now = new Date();

  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - (5 - index),
      1
    );

    const submitted = complaints.filter((item) => {
      const created = new Date(item.created_at);

      return (
        created.getFullYear() === date.getFullYear() &&
        created.getMonth() === date.getMonth()
      );
    }).length;

    return {
      label: date.toLocaleDateString("en-IN", {
        month: "short",
        year: "2-digit",
      }),
      submitted,
    };
  });

  // Category analytics
  const categoryData = Object.entries(
    complaints.reduce<Record<string, number>>((result, item) => {
      const category = item.category || "Uncategorized";

      result[category] = (result[category] || 0) + 1;

      return result;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  // Daily complaint trend — last 30 calendar days
  const today = new Date();

  const dailyData = Array.from({ length: 30 }, (_, index) => {
    const date = new Date(today);
    date.setHours(0, 0, 0, 0);
    date.setDate(today.getDate() - (29 - index));

    const dateKey = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");

    const count = complaints.filter((item) => {
      const created = new Date(item.created_at);

      const createdKey = [
        created.getFullYear(),
        String(created.getMonth() + 1).padStart(2, "0"),
        String(created.getDate()).padStart(2, "0"),
      ].join("-");

      return createdKey === dateKey;
    }).length;

    return {
      date: date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      }),
      total: count,
    };
  });

  // Category data for trend component
  const categoryTrendData = categoryData.map(([category, count]) => ({
    category,
    total: count,
  }));

  // Severity analytics
  const severityData = ["Critical", "High", "Medium", "Low"].map(
    (severity) => ({
      name: severity,
      count: complaints.filter(
        (item) =>
          (item.severity || "").toLowerCase() === severity.toLowerCase()
      ).length,
    })
  );

  // Status analytics
  const statusData = [
    { name: "Pending", count: pending },
    { name: "Verified", count: verified },
    { name: "In Progress", count: inProgress },
    { name: "Resolved", count: resolved },
    { name: "Rejected", count: rejected },
  ];

  // Administrative insights
  const topCategory = categoryData[0];

  const currentMonth = monthlyData[5].submitted;
  const previousMonth = monthlyData[4].submitted;

  const monthlyChange =
    previousMonth > 0
      ? Math.round(
          ((currentMonth - previousMonth) / previousMonth) * 100
        )
      : null;

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Navigation */}
      <nav className="border-b border-slate-200 bg-white px-6 py-5 shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <Link href="/" className="text-2xl font-extrabold text-blue-900">
            CivicPulse <span className="text-blue-600">AI</span>
          </Link>

          <div className="text-right">
            <p className="font-semibold text-slate-800">
              {profile.full_name}
            </p>
            <p className="text-xs font-semibold text-blue-600">
              Administrator
            </p>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-6 py-6">
        <AdminNavigation />
      </div>

      <div className="mx-auto max-w-7xl px-6 pb-10">
        {/* Page Heading */}
        <section className="mb-10">
          <p className="font-semibold uppercase tracking-widest text-blue-700">
            ADMINISTRATION PORTAL
          </p>

          <h1 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Civic Analytics & Insights 📊
          </h1>

          <p className="mt-3 text-slate-500">
            Understand complaint patterns, monitor performance and identify
            areas requiring administrative attention.
          </p>
        </section>

        {/* Statistics Cards */}
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { name: "Total Complaints", value: total, icon: "📋" },
            { name: "Active Complaints", value: active, icon: "🔄" },
            { name: "Resolved", value: resolved, icon: "✅" },
            {
              name: "Resolution Rate",
              value: `${resolutionRate}%`,
              icon: "📈",
            },
          ].map((item) => (
            <div
              key={item.name}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="text-3xl">{item.icon}</div>

              <p className="mt-4 text-sm text-slate-500">
                {item.name}
              </p>

              <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                {item.value}
              </h2>
            </div>
          ))}
        </section>

        {/* Interactive Complaint Charts */}
        <AnalyticsCharts
          monthlyData={monthlyData}
          statusData={statusData}
          categoryData={categoryData}
          severityData={severityData}
        />

        {/* Geographic Hotspot Map */}
        <AdminHotspotMap complaints={hotspotComplaints} />

        {/* Department Performance */}
        <DepartmentPerformanceCharts
          departments={departmentPerformance}
        />

        {/* Complaint Trends & Predictive Analytics */}
        <ComplaintTrendCharts
          dailyData={dailyData}
          categoryData={categoryTrendData}
        />

        {/* Administrative Insights */}
        <section className="mt-10">
          <h2 className="mb-6 text-2xl font-extrabold text-slate-900">
            Administrative Insights 💡
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-6">
              <p className="text-sm font-bold text-blue-700">
                Most Reported Category
              </p>

              <h3 className="mt-3 text-xl font-extrabold text-blue-950">
                {topCategory?.[0] || "No data"}
              </h3>

              <p className="mt-2 text-sm text-blue-800">
                {topCategory
                  ? `${topCategory[1]} complaints in this category.`
                  : "Insights will appear after complaints are submitted."}
              </p>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-amber-50 p-6">
              <p className="text-sm font-bold text-amber-700">
                Active Workload
              </p>

              <h3 className="mt-3 text-3xl font-extrabold text-amber-950">
                {active}
              </h3>

              <p className="mt-2 text-sm text-amber-800">
                Complaints awaiting resolution or further action.
              </p>
            </div>

            <div className="rounded-2xl border border-green-100 bg-green-50 p-6">
              <p className="text-sm font-bold text-green-700">
                Monthly Comparison
              </p>

              <h3 className="mt-3 text-2xl font-extrabold text-green-950">
                {monthlyChange === null
                  ? "Not available"
                  : `${monthlyChange > 0 ? "+" : ""}${monthlyChange}%`}
              </h3>

              <p className="mt-2 text-sm text-green-800">
                Change in submissions compared with the previous month.
              </p>
            </div>
          </div>
        </section>

        {/* Latest Complaint Records */}
        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-extrabold text-slate-900">
            Latest Complaint Records
          </h2>

          <div className="mt-5 space-y-4">
            {complaints.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap justify-between gap-3 border-b border-slate-100 pb-4 last:border-0"
              >
                <div>
                  <p className="font-semibold text-slate-800">
                    {item.title}
                  </p>

                  <p className="mt-1 text-xs capitalize text-slate-500">
                    {item.category} · {item.status.replace(/_/g, " ")}
                  </p>
                </div>

                <p className="text-xs text-slate-400">
                  {formatDate(item.created_at)}
                </p>
              </div>
            ))}

            {complaints.length === 0 && (
              <p className="text-center text-slate-500">
                No complaint records available.
              </p>
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-16 border-t border-slate-200 py-6 text-center text-sm text-slate-400">
          © 2026 CivicPulse AI. Analytics Dashboard.
        </footer>
      </div>
    </main>
  );
}