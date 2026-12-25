
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/server";
import ComplaintFilters from "./complaint-filters";
import ExportComplaintsButton from "./export-complaints-button";
import AdminNavigation from "../admin-navigation";

export default async function AdminComplaintsPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Verify administrator role
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile || profile.role !== "admin") {
    redirect("/login");
  }

  // Fetch all complaints with their assigned departments
  const { data: complaints, error: complaintsError } = await supabase
    .from("issues")
    .select(`
      id,
      title,
      description,
      category,
      severity,
      status,
      address,
      created_at,
      department_id,
      department:departments (
        name
      )
    `)
    .order("created_at", { ascending: false });

  if (complaintsError) {
    console.error("Complaints fetch error:", complaintsError);
    throw new Error("Unable to load complaints.");
  }

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <nav className="flex items-center justify-between border-b bg-white px-6 py-5">
        <Link
          href="/admin/dashboard"
          className="text-2xl font-extrabold text-blue-900"
        >
          CivicPulse <span className="text-blue-600">AI</span>
        </Link>

        <Link
          href="/admin/dashboard"
          className="font-semibold text-blue-600 hover:text-blue-800"
        >
          Back to Dashboard
        </Link>
      </nav>

      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Shared Admin Navigation */}
        <AdminNavigation />

        <p className="font-semibold uppercase tracking-widest text-blue-700">
          ADMINISTRATION PORTAL
        </p>

        <h1 className="mt-3 text-3xl font-extrabold text-slate-900">
          Manage Complaints
        </h1>

        <p className="mt-3 text-slate-500">
          Review and manage complaints submitted by citizens across the city.
        </p>

        {/* Complaints Management */}
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900">
              All Complaints
            </h2>

            <div className="flex flex-wrap items-center gap-3">
              <ExportComplaintsButton complaints={complaints ?? []} />

              <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
                {complaints?.length ?? 0} Total
              </span>
            </div>
          </div>

          <ComplaintFilters complaints={complaints ?? []} />
        </div>
      </div>
    </main>
  );
}