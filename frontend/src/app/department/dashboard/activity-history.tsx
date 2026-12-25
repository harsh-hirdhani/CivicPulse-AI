import Link from "next/link";


type Activity = {
  id: string;
  issue_id: string;
  updated_by: string | null;
  old_status: string | null;
  new_status: string | null;
  note: string | null;
  created_at: string;
  issue_title: string;
};

function formatStatus(status: string | null) {
  if (!status) return "No status";

  return status.replaceAll("_", " ");
}

export default function ActivityHistory({
  activities,
}: {
  activities: Activity[];
}) {
  return (
    <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Recent Department Activity
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Latest recorded updates and remarks on assigned complaints.
          </p>
        </div>

        <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {activities.length} Recent Activities
        </span>
      </div>

      {activities.length === 0 ? (
        <div className="mt-5 rounded-lg bg-slate-50 p-6 text-center">
          <p className="font-semibold text-slate-700">
            No activity recorded yet.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Complaint updates and remarks will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex gap-4 border-l-2 border-blue-200 pb-4 pl-4"
            >
              <div className="mt-1 h-3 w-3 shrink-0 rounded-full bg-blue-600" />

              <div className="min-w-0 flex-1">
                <Link
                  href={`/department/complaints/${activity.issue_id}`}
                  className="font-semibold text-blue-700 hover:underline"
                >
                  {activity.issue_title}
                </Link>

                {activity.old_status || activity.new_status ? (
                  <p className="mt-2 text-sm text-slate-700">
                    Status changed:{" "}
                    <span className="font-medium capitalize">
                      {formatStatus(activity.old_status)}
                    </span>
                    {" → "}
                    <span className="font-semibold capitalize text-green-700">
                      {formatStatus(activity.new_status)}
                    </span>
                  </p>
                ) : null}

                {activity.note && (
                  <div className="mt-2 rounded-lg bg-slate-50 p-3">
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Activity Note
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                      {activity.note}
                    </p>
                  </div>
                )}

                <p className="mt-2 text-xs text-slate-400">
                  {new Date(activity.created_at).toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}