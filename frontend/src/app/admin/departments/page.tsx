
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/server";
import AddDepartmentForm from "./add-department-form";
import DepartmentFilters from "./department-filters";
import AdminNavigation from "../admin-navigation";

type Department = {
  id: string;
  name: string;
  description: string | null;
  contact_email: string | null;
  is_active: boolean;
  created_at: string;
};

type Issue = {
  department_id: string | null;
  status: string;
};

export default async function AdminDepartmentsPage() {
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
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || profile?.role !== "admin") {
    redirect("/login");
  }

  const {
    data: departments,
    error: departmentsError,
  } = await supabase
    .from("departments")
    .select("id, name, description, contact_email, is_active, created_at")
    .order("name", { ascending: true });

  const { data: issues, error: issuesError } = await supabase
    .from("issues")
    .select("department_id, status");

  const departmentList = (departments ?? []) as Department[];
  const issueList = (issues ?? []) as Issue[];

  const complaintCounts: Record<string, number> = {};

  issueList.forEach((issue) => {
    if (issue.department_id) {
      complaintCounts[issue.department_id] =
        (complaintCounts[issue.department_id] || 0) + 1;
    }
  });

  const totalDepartments = departmentList.length;

  const activeDepartments = departmentList.filter(
    (department) => department.is_active
  ).length;

  const inactiveDepartments = totalDepartments - activeDepartments;

  const totalAssignedComplaints = issueList.filter(
    (issue) => issue.department_id !== null
  ).length;

  const departmentPerformance = departmentList.map((department) => {
    const departmentIssues = issueList.filter(
      (issue) => issue.department_id === department.id
    );

    const total = departmentIssues.length;

    const resolved = departmentIssues.filter(
      (issue) => issue.status === "resolved"
    ).length;

    const pending = departmentIssues.filter(
      (issue) => issue.status === "pending"
    ).length;

    const inProgress = departmentIssues.filter(
      (issue) => issue.status === "in_progress"
    ).length;

    const verified = departmentIssues.filter(
      (issue) => issue.status === "verified"
    ).length;

    const rejected = departmentIssues.filter(
      (issue) => issue.status === "rejected"
    ).length;

    const activeWorkload = pending + verified + inProgress;

    const resolutionRate =
      total > 0 ? Math.round((resolved / total) * 100) : 0;

    return {
      id: department.id,
      name: department.name,
      isActive: department.is_active,
      total,
      resolved,
      pending,
      inProgress,
      verified,
      rejected,
      activeWorkload,
      resolutionRate,
    };
  });

  const sortedPerformance = [...departmentPerformance].sort(
    (a, b) => b.resolutionRate - a.resolutionRate
  );

  const highestWorkload = [...departmentPerformance].sort(
    (a, b) => b.activeWorkload - a.activeWorkload
  )[0];

  const highestResolution = sortedPerformance.find(
    (department) => department.total > 0
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/admin/dashboard"
              className="mb-3 inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800"
            >
              ← Back to Admin Dashboard
            </Link>

            <h1 className="text-3xl font-bold text-slate-900">
              Department Management
            </h1>

            <p className="mt-2 text-sm text-slate-600">
              Manage departments and monitor their assigned complaints.
            </p>
          </div>

          <div className="rounded-lg bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700">
            Admin Control Panel
          </div>
        </div>

        {/* Shared Admin Navigation */}
        <AdminNavigation />

        {/* Error Messages */}
        {departmentsError && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Unable to load departments: {departmentsError.message}
          </div>
        )}

        {issuesError && (
          <div className="mb-6 rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800">
            Complaint performance data could not be loaded.
          </div>
        )}

        {/* Add Department Form */}
        <AddDepartmentForm />

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Total Departments
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {totalDepartments}
            </p>
          </div>

          <div className="rounded-xl border border-green-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Active Departments
            </p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {activeDepartments}
            </p>
          </div>

          <div className="rounded-xl border border-orange-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Inactive Departments
            </p>
            <p className="mt-2 text-3xl font-bold text-orange-600">
              {inactiveDepartments}
            </p>
          </div>

          <div className="rounded-xl border border-blue-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Assigned Complaints
            </p>
            <p className="mt-2 text-3xl font-bold text-blue-600">
              {totalAssignedComplaints}
            </p>
          </div>
        </div>

        {/* Department Performance Comparison */}
        <section className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-slate-900">
              Department Performance Comparison
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Compare complaint workload and resolution performance across departments.
            </p>
          </div>

          {issuesError ? (
            <p className="rounded-lg bg-yellow-50 p-4 text-sm text-yellow-800">
              Performance comparison is unavailable because complaint data could not be loaded.
            </p>
          ) : departmentPerformance.length === 0 ? (
            <p className="py-8 text-center text-slate-500">
              No departments available for comparison.
            </p>
          ) : (
            <>
              <div className="mb-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-blue-50 p-5">
                  <p className="text-sm font-semibold text-blue-700">
                    Highest Active Workload
                  </p>

                  <h3 className="mt-2 text-xl font-extrabold text-blue-950">
                    {highestWorkload?.name || "No data"}
                  </h3>

                  <p className="mt-1 text-sm text-blue-800">
                    {highestWorkload?.activeWorkload || 0} active complaints
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-5">
                  <p className="text-sm font-semibold text-green-700">
                    Highest Resolution Rate
                  </p>

                  <h3 className="mt-2 text-xl font-extrabold text-green-950">
                    {highestResolution?.name || "No resolved data"}
                  </h3>

                  <p className="mt-1 text-sm text-green-800">
                    {highestResolution
                      ? `${highestResolution.resolutionRate}% resolution rate`
                      : "No complaints available"}
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                {sortedPerformance.map((department) => (
                  <div
                    key={department.id}
                    className="rounded-xl border border-slate-200 p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">
                          {department.name}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          {department.isActive
                            ? "Active Department"
                            : "Inactive Department"}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-2xl font-extrabold text-blue-700">
                          {department.resolutionRate}%
                        </p>

                        <p className="text-xs text-slate-500">
                          Resolution Rate
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-green-600"
                        style={{
                          width: `${department.resolutionRate}%`,
                        }}
                      />
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                      {[
                        {
                          label: "Total",
                          value: department.total,
                          color: "text-slate-900",
                        },
                        {
                          label: "Resolved",
                          value: department.resolved,
                          color: "text-green-700",
                        },
                        {
                          label: "Pending",
                          value: department.pending,
                          color: "text-amber-700",
                        },
                        {
                          label: "In Progress",
                          value: department.inProgress,
                          color: "text-orange-700",
                        },
                        {
                          label: "Verified",
                          value: department.verified,
                          color: "text-blue-700",
                        },
                        {
                          label: "Rejected",
                          value: department.rejected,
                          color: "text-red-700",
                        },
                      ].map((metric) => (
                        <div
                          key={metric.label}
                          className="rounded-lg bg-slate-50 p-3"
                        >
                          <p className="text-xs text-slate-500">
                            {metric.label}
                          </p>

                          <p className={`mt-1 text-xl font-bold ${metric.color}`}>
                            {metric.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    <p className="mt-4 text-sm font-medium text-slate-600">
                      Current active workload: {department.activeWorkload} complaints
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        {/* Department Directory */}
        <section>
          <h2 className="mb-5 text-2xl font-extrabold text-slate-900">
            Department Directory
          </h2>

          <DepartmentFilters
            departments={departmentList}
            complaintCounts={complaintCounts}
          />
        </section>

        {/* Footer */}
        <div className="mt-6 flex flex-col justify-between gap-2 text-sm text-slate-500 sm:flex-row">
          <p>CivicPulse AI — Department Management</p>

          <Link
            href="/admin/complaints"
            className="font-medium text-blue-600 hover:text-blue-800"
          >
            View All Complaints →
          </Link>
        </div>
      </div>
    </main>
  );
}