import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../../../lib/supabase/server";

type Issue = {
  id: string;
  title: string;
  category: string;
  severity: string;
  status: string;
  address: string | null;
  created_at: string;
};

type Department = {
  name: string;
  description: string | null;
  contact_email: string | null;
};

type Profile = {
  full_name: string | null;
  role: string;
  department_id: string | null;
};

export default async function DepartmentDashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: profileData, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, role, department_id")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profileData || profileData.role !== "department") {
    redirect("/login");
  }

  const profile = profileData as Profile;

  if (!profile.department_id) {
    return (
      <main className="min-h-screen bg-slate-50 p-8">
        <h1 className="text-2xl font-bold text-red-700">
          Department Not Assigned
        </h1>
        <p className="mt-3 text-slate-600">
          Your account has not been assigned to a department.
          Please contact the administrator.
        </p>
      </main>
    );
  }

  const { data: departmentData, error: departmentError } = await supabase
    .from("departments")
    .select("name, description, contact_email")
    .eq("id", profile.department_id)
    .maybeSingle();

  if (departmentError || !departmentData) {
    return (
      <main className="min-h-screen bg-slate-50 p-8">
        <h1 className="text-2xl font-bold text-red-700">
          Department Information Unavailable
        </h1>
        <p className="mt-3 text-slate-600">
          We could not retrieve your department information.
          Please contact the administrator.
        </p>
      </main>
    );
  }

  const department = departmentData as Department;

  const { data: issuesData, error: issuesError } = await supabase
    .from("issues")
    .select(
      "id, title, category, severity, status, address, created_at"
    )
    .eq("department_id", profile.department_id)
    .order("created_at", { ascending: false });

  if (issuesError) {
    return (
      <main className="min-h-screen bg-slate-50 p-8">
        <h1 className="text-2xl font-bold text-red-700">
          Unable to Load Complaints
        </h1>
        <p className="mt-3 text-slate-600">
          {issuesError.message}
        </p>
      </main>
    );
  }

  const complaintList = (issuesData ?? []) as Issue[];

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

  const stats = [
    {
      title: "Total Assigned",
      value: total,
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Pending",
      value: pending,
      color: "bg-yellow-50 text-yellow-700",
    },
    {
      title: "In Progress",
      value: inProgress,
      color: "bg-purple-50 text-purple-700",
    },
    {
      title: "Resolved",
      value: resolved,
      color: "bg-green-50 text-green-700",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b bg-white px-6 py-5">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <Link href="/" className="text-xl font-bold text-blue-900">
              CivicPulse AI
            </Link>

            <p className="mt-1 text-sm text-slate-500">
              Department Management Portal
            </p>
          </div>

          <div className="text-sm text-slate-600">
            Welcome,{" "}
            <span className="font-semibold text-slate-900">
              {profile.full_name || "Department User"}
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">
        <section className="rounded-2xl bg-blue-900 p-7 text-white shadow-sm">
          <p className="text-sm text-blue-200">
            Your Assigned Department
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            {department.name}
          </h1>

          <p className="mt-3 max-w-2xl text-sm text-blue-100">
            {department.description ||
              "Manage and resolve civic complaints assigned to your department."}
          </p>

          {department.contact_email && (
            <p className="mt-3 text-sm text-blue-200">
              Contact: {department.contact_email}
            </p>
          )}
        </section>

        <section className="mt-8">
          <h2 className="mb-5 text-xl font-bold text-slate-900">
            Complaint Overview
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.title}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <p className="mt-3 text-3xl font-bold text-slate-900">
                  {stat.value}
                </p>

                <span
                  className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${stat.color}`}
                >
                  Complaints
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Verified Complaints
          </h2>

          <p className="mt-2 text-2xl font-bold text-blue-700">
            {verified}
          </p>

          <p className="mt-1 text-sm text-slate-500">
            Complaints verified and awaiting further action.
          </p>
        </section>

        <section className="mt-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">
              Recently Assigned Complaints
            </h2>

            <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
              {total} Total
            </span>
          </div>

          {complaintList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <h3 className="text-lg font-semibold text-slate-700">
                No Complaints Assigned
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                New complaints assigned to your department will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {complaintList.slice(0, 10).map((issue) => (
                <div
                  key={issue.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div>
                      <h3 className="font-bold text-slate-900">
                        {issue.title}
                      </h3>

                      <p className="mt-2 text-sm text-slate-500">
                        {issue.category}
                      </p>

                      {issue.address && (
                        <p className="mt-1 text-sm text-slate-500">
                          {issue.address}
                        </p>
                      )}

                      <p className="mt-2 text-xs text-slate-400">
                        Reported:{" "}
                        {new Date(issue.created_at).toLocaleDateString("en-IN")}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-start gap-2">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {issue.status.replace("_", " ")}
                      </span>

                      <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                        {issue.severity}
                      </span>

                      <Link
                        href={`/department/complaints/${issue.id}`}
                        className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}