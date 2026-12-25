
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../../../lib/supabase/server";
import StatusUpdateForm from "./status-update-form";
import DepartmentAssignmentForm from "./department-assignment-form";
import AdminNavigation from "../../admin-navigation";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function AdminComplaintDetailsPage({
  params,
}: Props) {
  const { id } = await params;

  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidRegex.test(id)) {
    notFound();
  }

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

  const { data: complaint, error } = await supabase
    .from("issues")
    .select(
      "id, title, description, category, severity, status, address, latitude, longitude, department_id, created_at, updated_at"
    )
    .eq("id", id)
    .single();

  if (error || !complaint) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <nav className="border-b bg-white px-6 py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link
            href="/admin/dashboard"
            className="text-2xl font-extrabold text-blue-900"
          >
            CivicPulse <span className="text-blue-600">AI</span>
          </Link>

          <Link
            href="/admin/complaints"
            className="font-semibold text-blue-600 hover:text-blue-800"
          >
            ← Back to Complaints
          </Link>
        </div>
      </nav>

      <div className="mx-auto max-w-5xl px-6 py-8">
        {/* Shared Admin Navigation */}
        <AdminNavigation />

        <p className="font-semibold uppercase tracking-widest text-blue-700">
          ADMINISTRATION PORTAL
        </p>

        <h1 className="mt-3 text-3xl font-extrabold text-slate-900">
          Complaint Details
        </h1>

        {/* Complaint Information */}
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-400">
                Complaint ID
              </p>

              <p className="mt-1 break-all text-sm font-semibold text-slate-700">
                {complaint.id}
              </p>
            </div>

            <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-bold text-blue-700">
              {complaint.status.replace("_", " ").toUpperCase()}
            </span>
          </div>

          <div className="mt-8 border-t pt-6">
            <h2 className="text-2xl font-bold text-slate-900">
              {complaint.title}
            </h2>

            <p className="mt-4 leading-7 text-slate-600">
              {complaint.description}
            </p>
          </div>

          <div className="mt-8 grid gap-6 border-t pt-6 sm:grid-cols-2">
            <div>
              <p className="text-sm text-slate-400">Category</p>
              <p className="mt-1 font-semibold text-slate-800">
                {complaint.category}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Severity</p>
              <p className="mt-1 font-semibold text-slate-800">
                {complaint.severity}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Location</p>
              <p className="mt-1 font-semibold text-slate-800">
                {complaint.address || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Submitted On</p>
              <p className="mt-1 font-semibold text-slate-800">
                {new Date(complaint.created_at).toLocaleString("en-IN")}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Last Updated</p>
              <p className="mt-1 font-semibold text-slate-800">
                {new Date(complaint.updated_at).toLocaleString("en-IN")}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Coordinates</p>
              <p className="mt-1 font-semibold text-slate-800">
                {complaint.latitude != null &&
                complaint.longitude != null
                  ? `${complaint.latitude}, ${complaint.longitude}`
                  : "Not available"}
              </p>
            </div>
          </div>
        </div>

        {/* Department Assignment */}
        <div className="mt-6">
          <DepartmentAssignmentForm
            issueId={complaint.id}
            currentDepartmentId={complaint.department_id}
          />
        </div>

        {/* Status Update and Admin Remarks */}
        <div className="mt-6">
          <StatusUpdateForm
            complaintId={complaint.id}
            currentStatus={complaint.status}
          />
        </div>
      </div>
    </main>
  );
}
