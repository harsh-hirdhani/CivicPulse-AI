import ActivityHistory from "./activity-history";
import DepartmentNavigation from "../department-navigation";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/server";

type Issue = {
  id: string;
  title: string;
  category: string;
  severity: string;
  status: string;
  address: string | null;
  created_at: string;
};

type IssueUpdate = {
  issue_id: string;
  new_status: string | null;
  created_at: string;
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

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, role, department_id")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile || profile.role !== "department") {
    redirect("/login");
  }

  if (!profile.department_id) {
    return (
      <main className="min-h-screen bg-slate-50 p-8">
        <h1 className="text-2xl font-bold text-red-700">
          Department Not Assigned
        </h1>
        <p className="mt-3 text-slate-600">
          Please contact the administrator to assign your department.
        </p>
      </main>
    );
  }

  const { data: department, error: departmentError } = await supabase
    .from("departments")
    .select("name, description, contact_email")
    .eq("id", profile.department_id)
    .maybeSingle();

  if (departmentError || !department) {
    return (
      <main className="min-h-screen bg-slate-50 p-8">
        <h1 className="text-2xl font-bold text-red-700">
          Department Information Unavailable
        </h1>
        <p className="mt-3 text-slate-600">
          {departmentError?.message || "Department not found."}
        </p>
      </main>
    );
  }

  const { data: issues, error: issuesError } = await supabase
    .from("issues")
    .select("id, title, category, severity, status, address, created_at")
    .eq("department_id", profile.department_id)
    .order("created_at", { ascending: false });

  if (issuesError) {
    return (
      <main className="min-h-screen bg-slate-50 p-8">
        <h1 className="text-2xl font-bold text-red-700">
          Unable to Load Complaints
        </h1>
        <p className="mt-3 text-slate-600">{issuesError.message}</p>
      </main>
    );
  }

  const complaintList: Issue[] = issues ?? [];

  // Fetch recent department activity
  let recentActivities: {
    id: string;
    issue_id: string;
    updated_by: string | null;
    old_status: string | null;
    new_status: string | null;
    note: string | null;
    created_at: string;
    issue_title: string;
  }[] = [];

  if (complaintList.length > 0) {
    const issueIds = complaintList.map((issue) => issue.id);

    const { data: activityData, error: activityError } = await supabase
      .from("issue_updates")
      .select(
        "id, issue_id, updated_by, old_status, new_status, note, created_at"
      )
      .in("issue_id", issueIds)
      .order("created_at", { ascending: false })
      .limit(10);

    if (!activityError && activityData) {
      recentActivities = activityData.map((activity) => ({
        ...activity,
        issue_title:
          complaintList.find((issue) => issue.id === activity.issue_id)?.title ??
          "Complaint",
      }));
    }
  }

  // Basic statistics
  const total = complaintList.length;

  const countByStatus = (status: string) =>
    complaintList.filter((issue) => issue.status === status).length;

  const pending = countByStatus("pending");
  const verified = countByStatus("verified");
  const inProgress = countByStatus("in_progress");
  const resolved = countByStatus("resolved");
  const rejected = countByStatus("rejected");

  const unresolved = total - resolved - rejected;

  // Priority statistics
  const countBySeverity = (severity: string) =>
    complaintList.filter(
      (issue) => issue.severity.toLowerCase() === severity
    ).length;

  const lowPriority = countBySeverity("low");
  const mediumPriority = countBySeverity("medium");

  const highPriority = complaintList.filter(
    (issue) =>
      issue.severity.toLowerCase() === "high" &&
      !["resolved", "rejected"].includes(issue.status)
  ).length;

  const criticalPriority = complaintList.filter(
    (issue) =>
      issue.severity.toLowerCase() === "critical" &&
      !["resolved", "rejected"].includes(issue.status)
  ).length;

  const urgentComplaints = complaintList
    .filter(
      (issue) =>
        ["high", "critical"].includes(issue.severity.toLowerCase()) &&
        !["resolved", "rejected"].includes(issue.status)
    )
    .sort((a, b) => {
      const aPriority =
        a.severity.toLowerCase() === "critical" ? 1 : 2;

      const bPriority =
        b.severity.toLowerCase() === "critical" ? 1 : 2;

      if (aPriority !== bPriority) {
        return aPriority - bPriority;
      }

      return (
        new Date(a.created_at).getTime() -
        new Date(b.created_at).getTime()
      );
    });

  // Resolution rate
  const resolutionRate =
    total > 0 ? Math.round((resolved / total) * 100) : 0;

  // Average resolution time
  const issueIds = complaintList.map((issue) => issue.id);

  let averageResolutionDays: number | null = null;
  let historyAvailable = true;

  if (issueIds.length > 0) {
    const { data: updates, error: updatesError } = await supabase
      .from("issue_updates")
      .select("issue_id, new_status, created_at")
      .in("issue_id", issueIds)
      .eq("new_status", "resolved")
      .order("created_at", { ascending: true });

    if (updatesError) {
      historyAvailable = false;
    } else {
      const firstResolution = new Map<string, string>();

      (updates as IssueUpdate[] | null)?.forEach((update) => {
        if (!firstResolution.has(update.issue_id)) {
          firstResolution.set(update.issue_id, update.created_at);
        }
      });

      const resolutionDurations = complaintList
        .filter((issue) => issue.status === "resolved")
        .map((issue) => {
          const resolvedAt = firstResolution.get(issue.id);

          if (!resolvedAt) {
            return null;
          }

          const duration =
            new Date(resolvedAt).getTime() -
            new Date(issue.created_at).getTime();

          if (!Number.isFinite(duration) || duration < 0) {
            return null;
          }

          return duration / (1000 * 60 * 60 * 24);
        })
        .filter((days): days is number => days !== null);

      if (resolutionDurations.length > 0) {
        averageResolutionDays =
          resolutionDurations.reduce((sum, days) => sum + days, 0) /
          resolutionDurations.length;
      }
    }
  }

  const percentage = (value: number) =>
    total > 0 ? Math.round((value / total) * 100) : 0;

  const stats = [
    {
      title: "Total Assigned",
      value: total,
      description: "All assigned complaints",
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Pending",
      value: pending,
      description: "Awaiting department action",
      color: "bg-yellow-50 text-yellow-700",
    },
    {
      title: "In Progress",
      value: inProgress,
      description: "Currently being addressed",
      color: "bg-purple-50 text-purple-700",
    },
    {
      title: "Resolved",
      value: resolved,
      description: "Successfully resolved",
      color: "bg-green-50 text-green-700",
    },
    {
      title: "Verified",
      value: verified,
      description: "Awaiting further action",
      color: "bg-indigo-50 text-indigo-700",
    },
    {
      title: "High Priority",
      value: highPriority,
      description: "Unresolved high-severity issues",
      color: "bg-orange-50 text-orange-700",
    },
    {
      title: "Critical",
      value: criticalPriority,
      description: "Unresolved critical issues",
      color: "bg-red-50 text-red-700",
    },
    {
      title: "Rejected",
      value: rejected,
      description: "Rejected complaints",
      color: "bg-slate-100 text-slate-700",
    },
  ];

  const statusBreakdown = [
    { name: "Pending", value: pending, color: "bg-yellow-500" },
    { name: "Verified", value: verified, color: "bg-blue-500" },
    { name: "In Progress", value: inProgress, color: "bg-purple-500" },
    { name: "Resolved", value: resolved, color: "bg-green-500" },
    { name: "Rejected", value: rejected, color: "bg-red-500" },
  ];

  const priorityBreakdown = [
    { name: "Critical", value: countBySeverity("critical"), color: "bg-red-600" },
    { name: "High", value: countBySeverity("high"), color: "bg-orange-500" },
    { name: "Medium", value: mediumPriority, color: "bg-yellow-500" },
    { name: "Low", value: lowPriority, color: "bg-green-500" },
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b bg-white px-6 py-5">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link href="/" className="text-xl font-bold text-blue-900">
              CivicPulse AI
            </Link>
            <p className="mt-1 text-sm text-slate-500">
              Department Management Portal
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <p className="text-sm text-slate-600">
              Welcome,{" "}
              <span className="font-semibold text-slate-900">
                {profile.full_name}
              </span>
            </p>
          </div>
        </div>
      </header>

      {/* Reusable Department Navigation */}
      <DepartmentNavigation />

      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Department Information */}
        <section className="rounded-2xl bg-blue-900 p-7 text-white shadow-sm">
          <p className="text-sm text-blue-200">
            Your Assigned Department
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            {department.name}
          </h1>

          <p className="mt-3 text-sm text-blue-100">
            {department.description ||
              "Manage and resolve civic complaints assigned to your department."}
          </p>

          {department.contact_email && (
            <p className="mt-3 text-sm text-blue-200">
              Contact: {department.contact_email}
            </p>
          )}
        </section>

        {/* Resolution Performance */}
        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Department Resolution Performance
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Percentage of assigned complaints marked as resolved.
              </p>
            </div>

            <p className="text-3xl font-bold text-green-700">
              {resolutionRate}%
            </p>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-green-600 transition-all"
              style={{ width: `${resolutionRate}%` }}
            />
          </div>

          <p className="mt-3 text-sm text-slate-500">
            {resolved} resolved out of {total} assigned complaints.
          </p>
        </section>

        {/* Performance Analytics */}
        <section className="mt-8">
          <h2 className="mb-5 text-xl font-bold text-slate-900">
            Department Performance Analytics
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">Resolution Rate</p>
              <p className="mt-3 text-3xl font-bold text-green-700">
                {resolutionRate}%
              </p>
              <p className="mt-2 text-xs text-slate-500">
                {resolved} of {total} assigned complaints resolved.
              </p>
            </div>

            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">
                Average Resolution Time
              </p>
              <p className="mt-3 text-3xl font-bold text-blue-700">
                {averageResolutionDays !== null
                  ? `${averageResolutionDays.toFixed(1)} days`
                  : "N/A"}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                {historyAvailable
                  ? "Based on available resolution history."
                  : "Resolution history could not be loaded."}
              </p>
            </div>

            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">Active Workload</p>
              <p className="mt-3 text-3xl font-bold text-orange-700">
                {unresolved}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                Assigned complaints not yet resolved or rejected.
              </p>
            </div>
          </div>
        </section>

        {/* Complaint Statistics */}
        <section className="mt-8">
          <h2 className="mb-5 text-xl font-bold text-slate-900">
            Department Complaint Overview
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
                  {stat.description}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Status Distribution */}
        <section className="mt-8 rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Complaint Status Distribution
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Distribution of all complaints assigned to your department.
          </p>

          <div className="mt-6 space-y-5">
            {statusBreakdown.map((item) => (
              <div key={item.name}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium text-slate-700">
                    {item.name}
                  </span>
                  <span className="text-slate-500">
                    {item.value} ({percentage(item.value)}%)
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${percentage(item.value)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Priority Distribution */}
        <section className="mt-8 rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Complaint Priority Analysis
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Severity distribution across all assigned complaints.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {priorityBreakdown.map((item) => (
              <div
                key={item.name}
                className="rounded-lg border border-slate-200 p-5"
              >
                <div className="flex items-center gap-2">
                  <span className={`h-3 w-3 rounded-full ${item.color}`} />
                  <p className="text-sm font-medium text-slate-600">
                    {item.name}
                  </p>
                </div>

                <p className="mt-3 text-3xl font-bold text-slate-900">
                  {item.value}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {percentage(item.value)}% of assigned complaints
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Urgent Complaints */}
        <section className="mt-8 rounded-xl border border-red-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Urgent Complaints
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Unresolved high and critical severity complaints requiring attention.
              </p>
            </div>

            <span className="w-fit rounded-full bg-red-100 px-3 py-1 text-sm font-bold text-red-700">
              {urgentComplaints.length} Urgent
            </span>
          </div>

          {urgentComplaints.length === 0 ? (
            <div className="mt-5 rounded-lg bg-green-50 p-5 text-center">
              <p className="font-semibold text-green-800">
                No urgent complaints currently.
              </p>
              <p className="mt-1 text-sm text-green-700">
                There are no unresolved high or critical severity complaints.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {urgentComplaints.slice(0, 5).map((issue) => (
                <div
                  key={issue.id}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-red-100 bg-red-50 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {issue.title}
                    </h3>

                    <p className="mt-1 text-sm text-slate-600">
                      {issue.category}
                      {issue.address ? ` • ${issue.address}` : ""}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Reported:{" "}
                      {new Date(issue.created_at).toLocaleDateString("en-IN")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold uppercase text-red-700">
                      {issue.severity}
                    </span>

                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold capitalize text-slate-700">
                      {issue.status.replace("_", " ")}
                    </span>

                    <Link
                      href={`/department/complaints/${issue.id}`}
                      className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {urgentComplaints.length > 5 && (
            <div className="mt-4">
              <Link
                href="/department/complaints"
                className="text-sm font-semibold text-blue-700 hover:underline"
              >
                View all {urgentComplaints.length} urgent complaints →
              </Link>
            </div>
          )}
        </section>

        {/* Recent Department Activity */}
        <ActivityHistory activities={recentActivities} />

        {/* Recently Assigned Complaints */}
        <section className="mt-8">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="text-xl font-bold text-slate-900">
              Recently Assigned Complaints
            </h2>

            <Link
              href="/department/complaints"
              className="text-sm font-semibold text-blue-700 hover:underline"
            >
              View All Complaints →
            </Link>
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
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700">
                        {issue.status.replace("_", " ")}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          issue.severity.toLowerCase() === "critical"
                            ? "bg-red-100 text-red-700"
                            : issue.severity.toLowerCase() === "high"
                              ? "bg-orange-100 text-orange-700"
                              : issue.severity.toLowerCase() === "medium"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-green-100 text-green-700"
                        }`}
                      >
                        {issue.severity}
                      </span>

                      <Link
                        href={`/department/complaints/${issue.id}`}
                        className="rounded-lg bg-blue-700 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-800"
                      >
                        Details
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