
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/server";
import DepartmentNavigation from "../department-navigation";

type Issue = {
  id: string;
  title: string;
  category: string;
  severity: string;
  status: string;
  address: string | null;
  created_at: string;
};

export default async function DepartmentComplaintsPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, department_id")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "department" || !profile.department_id) {
    redirect("/login");
  }

  const { data: department } = await supabase
    .from("departments")
    .select("id, name")
    .eq("id", profile.department_id)
    .single();

  if (!department) {
    redirect("/login");
  }

  const { data: issues, error } = await supabase
    .from("issues")
    .select(
      "id, title, category, severity, status, address, created_at"
    )
    .eq("department_id", profile.department_id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Unable to load department complaints.");
  }

  const complaintList: Issue[] = issues ?? [];

  const total = complaintList.length;
  const pending = complaintList.filter(
    (issue) => issue.status === "pending"
  ).length;
  const verified = complaintList.filter(
    (issue) => issue.status === "verified"
  ).length;
  const inProgress = complaintList.filter(
    (issue) => issue.status === "in_progress"
  ).length;
  const resolved = complaintList.filter(
    (issue) => issue.status === "resolved"
  ).length;

  return (
    <main className="min-h-screen bg-slate-50">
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
        </div>
      </header>

      <DepartmentNavigation />

      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
            {department.name}
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Manage Complaints
          </h1>

          <p className="mt-2 text-slate-600">
            View and manage civic complaints assigned to your department.
          </p>
        </div>

        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: "Total Complaints", value: total },
            { label: "Pending", value: pending },
            { label: "Verified", value: verified },
            { label: "In Progress", value: inProgress },
            { label: "Resolved", value: resolved },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-slate-500">{stat.label}</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {stat.value}
              </p>
            </div>
          ))}
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="text-lg font-bold text-slate-900">
              Assigned Complaints
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Complaints assigned to {department.name}.
            </p>
          </div>

          {complaintList.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="font-semibold text-slate-700">
                No complaints assigned yet.
              </p>
              <p className="mt-2 text-sm text-slate-500">
                New assigned complaints will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Complaint</th>
                    <th className="px-6 py-4 font-semibold">Category</th>
                    <th className="px-6 py-4 font-semibold">Severity</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold">Date</th>
                    <th className="px-6 py-4 font-semibold">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {complaintList.map((issue) => (
                    <tr key={issue.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-900">
                          {issue.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {issue.address || "Address not provided"}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {issue.category}
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700">
                          {issue.severity}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
                          {issue.status.replace("_", " ")}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                        {new Date(issue.created_at).toLocaleDateString(
                          "en-IN"
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <Link
                          href={`/department/complaints/${issue.id}`}
                          className="font-semibold text-blue-700 hover:text-blue-900"
                        >
                          View Details →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
