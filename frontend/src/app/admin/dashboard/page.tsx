
import { redirect } from "next/navigation";
import Link from "next/link";
import LogoutButton from "../../citizen/dashboard/logout-button";
import AdminNavigation from "../admin-navigation";
import { createClient } from "../../../lib/supabase/server";

type Complaint = {
  id: string;
  title: string;
  category: string;
  severity: string;
  status: string;
  address: string | null;
  created_at: string;
};

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) redirect("/login");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile || profile.role !== "admin") {
    redirect("/login");
  }

  const { data, error: complaintsError } = await supabase
    .from("issues")
    .select("id, title, category, severity, status, address, created_at")
    .order("created_at", { ascending: false });

  if (complaintsError) {
    throw new Error("Unable to load complaint statistics.");
  }

  const complaints = (data ?? []) as Complaint[];
  const total = complaints.length;

  const countStatus = (status: string) =>
    complaints.filter((item) => item.status === status).length;

  const pending = countStatus("pending");
  const verified = countStatus("verified");
  const inProgress = countStatus("in_progress");
  const resolved = countStatus("resolved");
  const rejected = countStatus("rejected");

  const highPriority = complaints.filter(
    (item) =>
      item.severity === "high" &&
      item.status !== "resolved" &&
      item.status !== "rejected"
  ).length;

  const criticalPriority = complaints.filter(
    (item) =>
      item.severity === "critical" &&
      item.status !== "resolved" &&
      item.status !== "rejected"
  ).length;

  const resolutionRate =
    total > 0 ? Math.round((resolved / total) * 100) : 0;

  const categoryCounts = complaints.reduce<Record<string, number>>(
    (result, item) => {
      result[item.category] = (result[item.category] || 0) + 1;
      return result;
    },
    {}
  );

  const categoryStats = Object.entries(categoryCounts).sort(
    (a, b) => b[1] - a[1]
  );

  const recentComplaints = complaints.slice(0, 5);

  const statistics = [
    { title: "Total Complaints", value: total, icon: "📋", color: "text-blue-700", bg: "bg-blue-50" },
    { title: "Pending Review", value: pending, icon: "⏳", color: "text-amber-700", bg: "bg-amber-50" },
    { title: "Verified", value: verified, icon: "🔍", color: "text-indigo-700", bg: "bg-indigo-50" },
    { title: "In Progress", value: inProgress, icon: "🔄", color: "text-orange-700", bg: "bg-orange-50" },
    { title: "Resolved", value: resolved, icon: "✅", color: "text-green-700", bg: "bg-green-50" },
    { title: "Rejected", value: rejected, icon: "❌", color: "text-red-700", bg: "bg-red-50" },
  ];

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <main className="min-h-screen bg-slate-50">
      <nav className="border-b border-slate-200 bg-white px-6 py-5 shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <Link href="/" className="text-2xl font-extrabold text-blue-900">
            CivicPulse <span className="text-blue-600">AI</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="font-semibold text-slate-800">
                {profile.full_name}
              </p>
              <p className="text-xs font-semibold text-blue-600">
                Administrator
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              {profile.full_name.charAt(0).toUpperCase()}
            </div>

            <LogoutButton />
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-6 py-6">
        <AdminNavigation />
      </div>

      <div className="mx-auto max-w-7xl px-6 pb-10">
        <section className="mb-10">
          <p className="font-semibold uppercase tracking-widest text-blue-700">
            ADMINISTRATION PORTAL
          </p>

          <h1 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Welcome, {profile.full_name}! 👋
          </h1>

          <p className="mt-3 text-slate-500">
            Monitor civic complaints, track performance and manage city-level
            issue resolution.
          </p>
        </section>

        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-extrabold text-slate-900">
              Complaint Overview
            </h2>

            <Link href="/admin/complaints" className="text-sm font-semibold text-blue-700 hover:underline">
              View All Complaints →
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {statistics.map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${item.bg}`}>
                  {item.icon}
                </div>
                <p className="text-sm font-medium text-slate-500">{item.title}</p>
                <h3 className={`mt-2 text-3xl font-extrabold ${item.color}`}>
                  {item.value}
                </h3>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-extrabold text-slate-900">
              Resolution Performance
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Percentage of all submitted complaints that have been resolved.
            </p>
            <div className="mt-6 flex items-end justify-between">
              <span className="text-4xl font-extrabold text-green-700">
                {resolutionRate}%
              </span>
              <span className="text-sm text-slate-500">
                {resolved} of {total} resolved
              </span>
            </div>
            <div className="mt-4 h-4 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-green-600 transition-all" style={{ width: `${resolutionRate}%` }} />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-extrabold text-slate-900">
              High Priority Overview
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Unresolved complaints requiring urgent attention.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-orange-50 p-5">
                <p className="text-sm font-semibold text-orange-700">High Priority</p>
                <p className="mt-2 text-3xl font-extrabold text-orange-800">{highPriority}</p>
              </div>
              <div className="rounded-xl bg-red-50 p-5">
                <p className="text-sm font-semibold text-red-700">Critical Priority</p>
                <p className="mt-2 text-3xl font-extrabold text-red-800">{criticalPriority}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-12">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Recent Complaints</h2>
              <p className="mt-1 text-sm text-slate-500">
                Latest five complaints submitted by citizens.
              </p>
            </div>
            <Link href="/admin/complaints" className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">
              Manage Complaints
            </Link>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {recentComplaints.length === 0 ? (
              <p className="p-8 text-center text-slate-500">
                No complaints have been submitted yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentComplaints.map((item) => (
                  <Link key={item.id} href={`/admin/complaints/${item.id}`} className="flex flex-wrap items-center justify-between gap-4 p-5 transition hover:bg-slate-50">
                    <div className="min-w-0">
                      <h3 className="font-bold text-slate-900">{item.title}</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {item.category} · {item.address || "Address not provided"}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">{formatDate(item.created_at)}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                        item.severity === "critical" ? "bg-red-100 text-red-700" :
                        item.severity === "high" ? "bg-orange-100 text-orange-700" :
                        item.severity === "medium" ? "bg-amber-100 text-amber-700" :
                        "bg-green-100 text-green-700"
                      }`}>
                        {item.severity.toUpperCase()}
                      </span>
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                        {item.status.replace("_", " ").toUpperCase()}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="mb-6 text-2xl font-extrabold text-slate-900">
            Complaint Categories
          </h2>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {categoryStats.length === 0 ? (
              <p className="text-center text-slate-500">
                Category statistics will appear when complaints are submitted.
              </p>
            ) : (
              <div className="space-y-5">
                {categoryStats.map(([category, count]) => {
                  const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
                  return (
                    <div key={category}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-slate-700">{category}</span>
                        <span className="text-sm font-bold text-slate-900">{count} ({percentage}%)</span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-blue-600" style={{ width: `${percentage}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="mb-6 text-2xl font-extrabold text-slate-900">
            Administration Tools
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Link href="/admin/complaints" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="mb-4 text-3xl">📋</div>
              <h3 className="text-lg font-bold text-slate-900">Manage Complaints</h3>
              <p className="mt-2 text-sm text-slate-500">
                Review, filter, assign and manage citizen complaints.
              </p>
              <span className="mt-4 inline-block text-sm font-semibold text-blue-700">Open Complaints →</span>
            </Link>

            <Link href="/admin/departments" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="mb-4 text-3xl">🏢</div>
              <h3 className="text-lg font-bold text-slate-900">Department Management</h3>
              <p className="mt-2 text-sm text-slate-500">
                Manage departments and monitor their assigned workloads.
              </p>
              <span className="mt-4 inline-block text-sm font-semibold text-blue-700">Open Departments →</span>
            </Link>
          </div>
        </section>

        <footer className="mt-16 border-t border-slate-200 py-6 text-center text-sm text-slate-400">
          © 2026 CivicPulse AI. Administration Portal.
        </footer>
      </div>
    </main>
  );
}