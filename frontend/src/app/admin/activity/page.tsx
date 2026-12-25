
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";
import AdminNavigation from "../admin-navigation";

type Activity = {
  id: string;
  issue_id: string;
  updated_by: string | null;
  old_status: string | null;
  new_status: string | null;
  note: string | null;
  created_at: string;
};

type Issue = {
  id: string;
  title: string;
  category: string;
};

type Profile = {
  id: string;
  full_name: string;
  role: string;
};

export default async function AdminActivityPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") redirect("/login");

  const { data: activities, error } = await supabase
    .from("issue_updates")
    .select(
      "id, issue_id, updated_by, old_status, new_status, note, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(30);

  const activityRows = (activities || []) as Activity[];

  const issueIds = [
    ...new Set(activityRows.map((activity) => activity.issue_id)),
  ];

  const userIds = [
    ...new Set(
      activityRows
        .map((activity) => activity.updated_by)
        .filter((id): id is string => Boolean(id))
    ),
  ];

  let issues: Issue[] = [];
  let profiles: Profile[] = [];

  if (issueIds.length > 0) {
    const { data } = await supabase
      .from("issues")
      .select("id, title, category")
      .in("id", issueIds);

    issues = (data || []) as Issue[];
  }

  if (userIds.length > 0) {
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, role")
      .in("id", userIds);

    profiles = (data || []) as Profile[];
  }

  const issueMap = new Map(issues.map((issue) => [issue.id, issue]));
  const profileMap = new Map(profiles.map((item) => [item.id, item]));

  function formatStatus(status: string | null) {
    if (!status) return null;

    return status.replaceAll("_", " ").replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function getActivityTitle(activity: Activity) {
    if (activity.note && !activity.old_status && !activity.new_status) {
      return "Administrative Note Added";
    }

    if (!activity.old_status && activity.new_status === "pending") {
      return "New Complaint Submitted";
    }

    if (activity.new_status === "resolved") {
      return "Complaint Resolved";
    }

    if (activity.new_status) {
      return "Complaint Status Updated";
    }

    return "Complaint Activity";
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-6">
          <Link
            href="/admin/dashboard"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            ← Back to Admin Dashboard
          </Link>

          <h1 className="mt-4 text-3xl font-bold text-slate-900">
            Admin Activity History
          </h1>

          <p className="mt-2 text-slate-600">
            Track recent complaint submissions, status changes, and
            administrative remarks.
          </p>
        </div>

        {/* Shared Admin Navigation */}
        <AdminNavigation />

        {/* Activity Statistics */}
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Recent Activities</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {activityRows.length}
            </p>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Status Changes</p>
            <p className="mt-2 text-3xl font-bold text-blue-600">
              {
                activityRows.filter(
                  (item) =>
                    item.old_status !== null &&
                    item.new_status !== null
                ).length
              }
            </p>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Administrative Notes</p>
            <p className="mt-2 text-3xl font-bold text-teal-600">
              {
                activityRows.filter(
                  (item) =>
                    Boolean(item.note) &&
                    !item.old_status &&
                    !item.new_status
                ).length
              }
            </p>
          </div>
        </div>

        {/* Activity Timeline */}
        <section className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <div className="border-b p-5">
            <h2 className="text-lg font-semibold text-slate-900">
              Recent Activity Timeline
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Showing the latest 30 activity records.
            </p>
          </div>

          {error ? (
            <div className="p-6 text-sm text-red-600">
              Unable to load activity history: {error.message}
            </div>
          ) : activityRows.length === 0 ? (
            <div className="p-10 text-center text-slate-500">
              No activity records found.
            </div>
          ) : (
            <div className="divide-y">
              {activityRows.map((activity) => {
                const issue = issueMap.get(activity.issue_id);

                const actor = activity.updated_by
                  ? profileMap.get(activity.updated_by)
                  : null;

                return (
                  <article key={activity.id} className="p-5">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row">
                      <div>
                        <h3 className="font-semibold text-slate-900">
                          {getActivityTitle(activity)}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          {actor
                            ? `${actor.full_name} (${actor.role})`
                            : "System / Unknown user"}
                        </p>
                      </div>

                      <span className="text-xs text-slate-500">
                        {formatDate(activity.created_at)}
                      </span>
                    </div>

                    <div className="mt-3 rounded-lg bg-slate-50 p-4">
                      {issue ? (
                        <>
                          <p className="font-medium text-slate-800">
                            {issue.title}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {issue.category}
                          </p>

                          <Link
                            href={`/admin/complaints/${activity.issue_id}`}
                            className="mt-2 inline-block text-sm font-medium text-blue-600 hover:underline"
                          >
                            View Complaint →
                          </Link>
                        </>
                      ) : (
                        <p className="text-sm text-slate-500">
                          Complaint details unavailable.
                        </p>
                      )}

                      {activity.old_status && activity.new_status && (
                        <p className="mt-3 text-sm text-slate-700">
                          <span className="font-medium">Status:</span>{" "}
                          {formatStatus(activity.old_status)} →{" "}
                          {formatStatus(activity.new_status)}
                        </p>
                      )}

                      {activity.note && (
                        <div className="mt-3 rounded-lg border-l-4 border-teal-500 bg-white p-3">
                          <p className="text-xs font-semibold uppercase text-teal-700">
                            Remark / Update Note
                          </p>

                          <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                            {activity.note}
                          </p>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
