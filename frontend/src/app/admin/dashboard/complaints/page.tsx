import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../../../lib/supabase/server";

type Complaint = {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: string;
  status: string;
  address: string | null;
  created_at: string;
};

export default async function AdminComplaintsPage() {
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

  const {
    data: complaintsData,
    error: complaintsError,
  } = await supabase
    .from("issues")
    .select(
      "id, title, description, category, severity, status, address, created_at"
    )
    .order("created_at", { ascending: false });

  if (complaintsError) {
    throw new Error("Unable to load complaints.");
  }

  const complaints = (complaintsData ?? []) as Complaint[];

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    verified: "bg-blue-100 text-blue-800",
    in_progress: "bg-purple-100 text-purple-800",
    resolved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <nav className="flex items-center justify-between border-b bg-white px-6 py-5">
        <Link
          href="/admin/dashboard"
          className="text-2xl font-extrabold text-blue-900"
        >
          CivicPulse <span className="text-blue-600">AI</span>
        </Link>

        <Link
          href="/admin/dashboard"
          className="font-semibold text-blue-600 hover:text-blue-800"
        >
          Back to Dashboard
        </Link>
      </nav>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <p className="font-semibold uppercase tracking-widest text-blue-700">
          ADMINISTRATION PORTAL
        </p>

        <h1 className="mt-3 text-3xl font-extrabold text-slate-900">
          Manage Complaints
        </h1>

        <p className="mt-3 text-slate-500">
          Review complaints submitted by citizens across the city.
        </p>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900">
              All Complaints
            </h2>

            <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
              {complaints.length} Total
            </span>
          </div>

          {complaints.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-4xl">📋</p>

              <h3 className="mt-4 text-lg font-bold text-slate-800">
                No complaints found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Citizen complaints will appear here.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {complaints.map((complaint: Complaint) => (
                <div
                  key={complaint.id}
                  className="rounded-xl border border-slate-200 p-5 transition hover:shadow-md"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {complaint.title}
                      </h3>

                      <p className="mt-2 text-sm text-slate-600">
                        {complaint.description}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        statusColors[complaint.status] ||
                        "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {complaint.status.replace("_", " ").toUpperCase()}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <p className="text-slate-400">Category</p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {complaint.category}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-400">Severity</p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {complaint.severity}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-400">Location</p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {complaint.address || "Not provided"}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-400">Submitted</p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {new Date(complaint.created_at).toLocaleDateString(
                          "en-IN"
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}