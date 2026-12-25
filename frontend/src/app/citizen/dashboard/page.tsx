import { redirect } from "next/navigation";
import Link from "next/link";
import LogoutButton from "./logout-button";
import { createClient } from "../../../lib/supabase/server";

export default async function CitizenDashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  // Load citizen profile
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, mobile, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    throw new Error("Unable to load your citizen profile.");
  }

  if (profile.role !== "citizen") {
    redirect("/login");
  }

  const fullName = profile.full_name;

  // Load real complaint statistics
  const { data: complaints, error: complaintsError } = await supabase
    .from("issues")
    .select("status")
    .eq("user_id", user.id);

  if (complaintsError) {
    throw new Error("Unable to load complaint statistics.");
  }

  // Load unread notification count
  const { count: unreadNotifications, error: notificationError } =
    await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_read", false);

  if (notificationError) {
    throw new Error("Unable to load notification statistics.");
  }

  const totalComplaints = complaints.length;

  const pendingIssues = complaints.filter(
    (item) => item.status === "pending"
  ).length;

  const resolvedIssues = complaints.filter(
    (item) => item.status === "resolved"
  ).length;

  const inProgressIssues = complaints.filter(
    (item) => item.status === "in_progress"
  ).length;

  const statistics = [
    { title: "Total Complaints", value: totalComplaints, icon: "📋" },
    { title: "Pending Issues", value: pendingIssues, icon: "⏳" },
    { title: "Resolved Issues", value: resolvedIssues, icon: "✅" },
    { title: "In Progress", value: inProgressIssues, icon: "🔄" },
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      {/* NAVBAR */}
      <nav className="flex items-center justify-between border-b bg-white px-6 py-5 shadow-sm">
        <Link href="/" className="text-2xl font-extrabold text-blue-900">
          CivicPulse <span className="text-blue-600">AI</span>
        </Link>

        <div className="flex items-center gap-4">
          <div className="hidden text-right sm:block">
            <p className="font-semibold text-slate-800">{fullName}</p>
            <p className="text-xs text-slate-500">Citizen Account</p>
          </div>

          <Link
            href="/citizen/profile"
            title="My Profile"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700 transition hover:bg-blue-200"
          >
            {fullName.charAt(0).toUpperCase()}
          </Link>

          <LogoutButton />
        </div>
      </nav>

      {/* DASHBOARD CONTENT */}
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-10">
          <p className="font-semibold text-blue-700">CITIZEN PORTAL</p>

          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Welcome back, {fullName}! 👋
          </h1>

          <p className="mt-3 text-slate-500">
            Together, let's make our city cleaner, safer and smarter.
          </p>
        </div>

        {/* REAL DATABASE STATISTICS */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {statistics.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-4 text-3xl">{item.icon}</div>

              <p className="text-sm font-medium text-slate-500">
                {item.title}
              </p>

              <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                {item.value}
              </h2>
            </div>
          ))}
        </div>

        {/* REPORT ISSUE */}
        <div className="mt-10 rounded-3xl bg-gradient-to-r from-blue-950 to-blue-700 p-8 text-white shadow-xl sm:p-12">
          <div className="max-w-2xl">
            <p className="font-semibold uppercase tracking-widest text-blue-200">
              Make a Difference
            </p>

            <h2 className="mt-4 text-3xl font-extrabold">
              Spotted a problem in your city?
            </h2>

            <p className="mt-4 leading-7 text-blue-100">
              Report potholes, garbage, water leakage, broken streetlights
              and other civic issues. Help your local administration build a
              better community.
            </p>

            <Link
              href="/citizen/report"
              className="mt-7 inline-block rounded-xl bg-white px-7 py-3.5 font-bold text-blue-800 transition hover:bg-blue-50"
            >
              + Report an Issue →
            </Link>
          </div>
        </div>

        {/* QUICK ACTIONS */}
        <div className="mt-10">
          <h2 className="mb-6 text-2xl font-extrabold text-slate-900">
            Quick Actions
          </h2>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {/* MY COMPLAINTS */}
            <Link
              href="/citizen/complaints"
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-4 text-3xl">📋</div>

              <h3 className="text-lg font-bold text-slate-900">
                My Complaints
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                View and track all your submitted complaints.
              </p>
            </Link>

            {/* MY PROFILE */}
            <Link
              href="/citizen/profile"
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-4 text-3xl">👤</div>

              <h3 className="text-lg font-bold text-slate-900">
                My Profile
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                View and update your personal information.
              </p>

              <span className="mt-3 inline-block text-xs font-semibold text-blue-600">
                Manage Profile →
              </span>
            </Link>

            {/* NEARBY ISSUES */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 text-3xl">📍</div>

              <h3 className="text-lg font-bold text-slate-900">
                Nearby Issues
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Explore civic problems reported around your area.
              </p>

              <span className="mt-3 inline-block text-xs font-semibold text-blue-600">
                Coming Soon
              </span>
            </div>

            {/* NOTIFICATIONS */}
            <Link
              href="/citizen/notifications"
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl">🔔</span>

                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                  {unreadNotifications ?? 0} Unread
                </span>
              </div>

              <h3 className="mt-4 text-lg font-bold text-slate-900">
                Notifications
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Stay informed about important complaint updates.
              </p>

              <span className="mt-3 inline-block text-xs font-semibold text-blue-600">
                View Notifications →
              </span>
            </Link>
          </div>
        </div>

        {/* FOOTER */}
        <footer className="mt-16 border-t border-slate-200 py-6 text-center text-sm text-slate-400">
          © 2026 CivicPulse AI. Making Cities Smarter, One Report at a Time.
        </footer>
      </div>
    </main>
  );
}