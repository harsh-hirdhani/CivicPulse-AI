
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../../../lib/supabase/server";
import DepartmentStatusUpdateForm from "./status-update-form";
import DepartmentNavigation from "../../department-navigation";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function DepartmentComplaintDetailsPage({
  params,
}: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, department_id")
    .eq("id", user.id)
    .single();

  if (
    !profile ||
    profile.role !== "department" ||
    !profile.department_id
  ) {
    redirect("/login");
  }

  const { data: complaint, error } = await supabase
    .from("issues")
    .select(
      "id, title, description, category, severity, status, address, latitude, longitude, created_at, updated_at, department_id"
    )
    .eq("id", id)
    .eq("department_id", profile.department_id)
    .maybeSingle();

  if (error || !complaint) {
    notFound();
  }

  const { data: department } = await supabase
    .from("departments")
    .select("name")
    .eq("id", profile.department_id)
    .maybeSingle();

  const { data: updates } = await supabase
    .from("issue_updates")
    .select("id, old_status, new_status, note, created_at")
    .eq("issue_id", complaint.id)
    .order("created_at", { ascending: true });

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    verified: "bg-blue-100 text-blue-800",
    in_progress: "bg-purple-100 text-purple-800",
    resolved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
  };

  const severityColors: Record<string, string> = {
    low: "bg-green-100 text-green-800",
    medium: "bg-yellow-100 text-yellow-800",
    high: "bg-orange-100 text-orange-800",
    critical: "bg-red-100 text-red-800",
  };

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b bg-white px-6 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <Link
              href="/department/dashboard"
              className="text-xl font-bold text-blue-900"
            >
              CivicPulse AI
            </Link>

            <p className="mt-1 text-sm text-slate-500">
              Department Management Portal
            </p>
          </div>

          <p className="hidden text-sm text-slate-600 sm:block">
            Welcome,{" "}
            <span className="font-semibold text-slate-900">
              {profile.full_name}
            </span>
          </p>
        </div>
      </header>

      {/* Reusable Navigation */}
      <DepartmentNavigation />

      <div className="mx-auto max-w-5xl px-4 py-8">
        <Link
          href="/department/complaints"
          className="mb-6 inline-block text-sm font-semibold text-blue-600 hover:underline"
        >
          ← Back to Assigned Complaints
        </Link>

        {/* Complaint Header */}
        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Complaint Details
              </p>

              <h1 className="mt-2 text-2xl font-bold text-slate-900">
                {complaint.title}
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Complaint ID: {complaint.id}
              </p>
            </div>

            <span
              className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${
                statusColors[complaint.status] ||
                "bg-slate-100 text-slate-700"
              }`}
            >
              {complaint.status.replaceAll("_", " ").toUpperCase()}
            </span>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <section className="space-y-6 md:col-span-2">
            {/* Complaint Information */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-bold text-slate-900">
                Complaint Information
              </h2>

              <div className="space-y-5">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Description
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-slate-800">
                    {complaint.description}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Address
                  </p>
                  <p className="mt-1 text-slate-800">
                    {complaint.address || "Address not provided"}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Category
                  </p>
                  <p className="mt-1 text-slate-800">
                    {complaint.category}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Location Coordinates
                  </p>
                  <p className="mt-1 text-slate-800">
                    {complaint.latitude != null &&
                    complaint.longitude != null
                      ? `${complaint.latitude}, ${complaint.longitude}`
                      : "Coordinates not available"}
                  </p>
                </div>
              </div>
            </div>

            {/* Status Update Form */}
            <DepartmentStatusUpdateForm
              issueId={complaint.id}
              currentStatus={complaint.status}
            />

            {/* Complaint Update History */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-lg font-bold text-slate-900">
                Complaint Update History
              </h2>

              {!updates || updates.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No updates available.
                </p>
              ) : (
                <div className="space-y-5">
                  {updates.map((update) => (
                    <div
                      key={update.id}
                      className="border-l-2 border-blue-200 pl-4"
                    >
                      {update.note ? (
                        <div>
                          <p className="font-semibold text-slate-800">
                            Complaint Note
                          </p>
                          <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                            {update.note}
                          </p>
                        </div>
                      ) : (
                        <p className="font-semibold text-slate-800">
                          Status Updated
                        </p>
                      )}

                      {update.new_status && (
                        <p className="mt-1 text-sm text-slate-600">
                          {update.old_status
                            ? `${update.old_status.replaceAll("_", " ")} → `
                            : ""}
                          {update.new_status.replaceAll("_", " ")}
                        </p>
                      )}

                      <p className="mt-2 text-xs text-slate-400">
                        {new Date(update.created_at).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Assignment Details */}
          <aside className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 font-bold text-slate-900">
                Assignment Details
              </h2>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-slate-500">Department</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {department?.name || "Department"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Assigned Employee</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {profile.full_name}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Severity</p>
                  <span
                    className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                      severityColors[complaint.severity] ||
                      "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {complaint.severity.toUpperCase()}
                  </span>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Submitted</p>
                  <p className="mt-1 text-sm text-slate-800">
                    {new Date(complaint.created_at).toLocaleString("en-IN")}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Last Updated</p>
                  <p className="mt-1 text-sm text-slate-800">
                    {new Date(complaint.updated_at).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
