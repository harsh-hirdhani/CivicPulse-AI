import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/server";
import ComplaintMap from "./complaint-map";

export default async function MyComplaintsPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: complaints, error } = await supabase
    .from("issues")
    .select(
      "id, title, category, description, address, severity, status, created_at, latitude, longitude"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("My complaints error:", error);
    throw new Error("Unable to load your complaints.");
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function getStatusStyle(status: string) {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "verified":
        return "bg-blue-100 text-blue-800";
      case "in_progress":
        return "bg-purple-100 text-purple-800";
      case "resolved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-slate-100 text-slate-700";
    }
  }

  function formatStatus(status: string) {
    return status.replace("_", " ").replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );
  }

  const mapComplaints = (complaints ?? []).map((complaint) => ({
    id: complaint.id,
    title: complaint.title,
    category: complaint.category,
    address: complaint.address,
    status: complaint.status,
    latitude:
      complaint.latitude === null ? null : Number(complaint.latitude),
    longitude:
      complaint.longitude === null ? null : Number(complaint.longitude),
  }));

  return (
    <main className="min-h-screen bg-slate-50">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-2xl font-extrabold text-blue-900">
            CivicPulse <span className="text-teal-600">AI</span>
          </Link>

          <Link
            href="/citizen/dashboard"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Back to Dashboard
          </Link>
        </div>
      </nav>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900">
            My Complaints
          </h1>

          <p className="mt-2 text-slate-600">
            Track your submitted civic complaints and monitor their progress.
          </p>

          <p className="mt-2 text-sm font-semibold text-blue-700">
            Total Complaints: {(complaints ?? []).length}
          </p>
        </div>

        <ComplaintMap complaints={mapComplaints} />

        <div className="mt-10">
          <h2 className="mb-5 text-2xl font-bold text-slate-900">
            Complaint History
          </h2>

          {!complaints || complaints.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <h3 className="text-lg font-bold text-slate-800">
                No complaints found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                You have not submitted any complaints yet.
              </p>

              <Link
                href="/citizen/report"
                className="mt-5 inline-block rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white hover:bg-blue-800"
              >
                Submit Your First Complaint
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {complaints.map((complaint) => (
                <div
                  key={complaint.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-lg font-bold text-slate-900">
                          {complaint.title}
                        </h3>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(
                            complaint.status
                          )}`}
                        >
                          {formatStatus(complaint.status)}
                        </span>
                      </div>

                      <p className="mt-2 text-sm font-semibold text-blue-700">
                        {complaint.category}
                      </p>

                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {complaint.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                        <span>
                          Location: {complaint.address || "Not provided"}
                        </span>

                        <span>
                          Date: {formatDate(complaint.created_at)}
                        </span>
                      </div>

                      <p className="mt-3 break-all text-xs text-slate-400">
                        Complaint ID: {complaint.id}
                      </p>
                    </div>

                    <div className="flex items-center">
                      <Link
                        href={`/citizen/complaints/${complaint.id}`}
                        className="inline-flex items-center justify-center whitespace-nowrap rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800"
                      >
                        View Details →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="mt-8 text-center text-sm text-slate-500">
          CivicPulse AI — Making Cities Smarter, One Report at a Time.
        </p>
      </section>
    </main>
  );
}