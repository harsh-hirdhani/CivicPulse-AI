import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../../../lib/supabase/server";

type ComplaintDetailsPageProps = {
  params: Promise<{ id: string }>;
};

const statusLabels: Record<string, string> = {
  pending: "Pending Review",
  verified: "Verified",
  in_progress: "In Progress",
  resolved: "Resolved",
  rejected: "Rejected",
};

function formatDate(date: string) {
  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusColor(status: string) {
  switch (status) {
    case "resolved":
      return "bg-green-100 text-green-700";
    case "rejected":
      return "bg-red-100 text-red-700";
    case "in_progress":
      return "bg-blue-100 text-blue-700";
    case "verified":
      return "bg-purple-100 text-purple-700";
    default:
      return "bg-amber-100 text-amber-700";
  }
}

function getTimelineIcon(status: string | null) {
  if (!status) return "✎";

  switch (status) {
    case "resolved":
      return "✓";
    case "rejected":
      return "✕";
    case "in_progress":
      return "⚙";
    case "verified":
      return "✓";
    default:
      return "●";
  }
}

export default async function ComplaintDetailsPage({
  params,
}: ComplaintDetailsPageProps) {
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

  const { data: complaint, error } = await supabase
    .from("issues")
    .select(
      "id, title, description, category, address, severity, status, created_at, updated_at"
    )
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to load complaint details.");
  }

  if (!complaint) {
    notFound();
  }

  // Fetch actual complaint history, including administrator remarks.
  const { data: updates, error: updatesError } = await supabase
    .from("issue_updates")
    .select("id, old_status, new_status, note, created_at")
    .eq("issue_id", complaint.id)
    .order("created_at", { ascending: true });

  if (updatesError) {
    throw new Error("Unable to load complaint history.");
  }

  const statusColor = getStatusColor(complaint.status);

  const severityColor =
    complaint.severity === "critical" || complaint.severity === "high"
      ? "bg-red-100 text-red-700"
      : complaint.severity === "low"
        ? "bg-green-100 text-green-700"
        : "bg-amber-100 text-amber-700";

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/citizen/complaints"
          className="mb-6 inline-flex items-center gap-2 font-semibold text-blue-700 hover:text-blue-900"
        >
          ← Back to My Complaints
        </Link>

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
            CivicPulse AI / Complaint Tracking
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Complaint Details
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Track the progress and activity of your reported civic issue.
          </p>
        </div>

        {/* Complaint Information */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">Complaint ID</p>

              <p className="mt-1 break-all font-mono text-sm text-slate-700">
                {complaint.id}
              </p>
            </div>

            <span
              className={`rounded-full px-4 py-2 text-sm font-semibold ${statusColor}`}
            >
              {statusLabels[complaint.status] ?? complaint.status}
            </span>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-6">
            <h2 className="text-2xl font-bold text-slate-900">
              {complaint.title}
            </h2>

            <p className="mt-3 leading-7 text-slate-600">
              {complaint.description}
            </p>
          </div>

          <div className="mt-6 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2">
            <div>
              <p className="text-sm text-slate-500">Category</p>
              <p className="mt-1 font-semibold text-slate-800">
                {complaint.category}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Severity</p>
              <span
                className={`mt-1 inline-block rounded-full px-3 py-1 text-sm font-semibold capitalize ${severityColor}`}
              >
                {complaint.severity}
              </span>
            </div>

            <div>
              <p className="text-sm text-slate-500">Reported Location</p>
              <p className="mt-1 font-semibold text-slate-800">
                {complaint.address}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Submitted On</p>
              <p className="mt-1 font-semibold text-slate-800">
                {formatDate(complaint.created_at)}
              </p>
            </div>
          </div>
        </section>

        {/* Complaint Activity and Admin Remarks */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Complaint Activity
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Status updates and remarks from the CivicPulse AI administration team.
              </p>
            </div>

            <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
              {updates.length} {updates.length === 1 ? "Update" : "Updates"}
            </span>
          </div>

          {updates.length === 0 ? (
            <div className="mt-6 rounded-xl bg-slate-50 p-6 text-center">
              <p className="font-semibold text-slate-700">
                No activity recorded yet.
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Complaint updates will appear here as they happen.
              </p>
            </div>
          ) : (
            <div className="mt-8 space-y-7">
              {updates.map((update, index) => {
                const isAdminRemark =
                  !update.old_status && !update.new_status && !!update.note;

                return (
                  <div key={update.id} className="relative flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg font-bold ${
                          isAdminRemark
                            ? "bg-teal-100 text-teal-700"
                            : getStatusColor(update.new_status || "pending")
                        }`}
                      >
                        {getTimelineIcon(update.new_status)}
                      </div>

                      {index !== updates.length - 1 && (
                        <div className="mt-2 min-h-10 w-0.5 flex-1 bg-slate-200" />
                      )}
                    </div>

                    <div className="flex-1 pb-2">
                      {isAdminRemark ? (
                        <>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold text-slate-900">
                              Administrator Remark
                            </h3>

                            <span className="rounded-full bg-teal-100 px-2.5 py-1 text-xs font-semibold text-teal-700">
                              ADMIN NOTE
                            </span>
                          </div>

                          <div className="mt-3 rounded-xl border border-teal-200 bg-teal-50 p-4">
                            <p className="text-sm leading-7 text-slate-700">
                              {update.note}
                            </p>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold text-slate-900">
                              {update.new_status
                                ? statusLabels[update.new_status] ??
                                  update.new_status
                                : "Complaint Activity"}
                            </h3>

                            {update.new_status && (
                              <span
                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusColor(
                                  update.new_status
                                )}`}
                              >
                                {update.new_status
                                  .replace("_", " ")
                                  .toUpperCase()}
                              </span>
                            )}
                          </div>

                          {update.old_status && (
                            <p className="mt-2 text-sm text-slate-500">
                              Previous status:{" "}
                              {statusLabels[update.old_status] ??
                                update.old_status}
                            </p>
                          )}

                          <p className="mt-2 text-sm leading-6 text-slate-600">
                            {update.note || "Complaint status updated."}
                          </p>
                        </>
                      )}

                      <p className="mt-2 text-xs font-medium text-slate-400">
                        {formatDate(update.created_at)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <p className="mt-8 text-center text-sm text-slate-500">
          CivicPulse AI — Making Cities Smarter, One Report at a Time.
        </p>
      </div>
    </main>
  );
}