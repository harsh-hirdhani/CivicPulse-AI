import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/server";
import NotificationsList from "./notifications-list";

export default async function NotificationsPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Verify citizen role
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile || profile.role !== "citizen") {
    redirect("/login");
  }

  // Fetch notifications belonging to the logged-in citizen
  const { data: notifications, error } = await supabase
    .from("notifications")
    .select(
      "id, issue_id, title, message, type, is_read, created_at"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Unable to load notifications.");
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-4xl">

        {/* Back to Dashboard */}
        <Link
          href="/citizen/dashboard"
          className="text-sm font-semibold text-blue-600 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        {/* Page Header */}
        <div className="mt-8">
          <h1 className="text-3xl font-bold text-slate-900">
            Notifications
          </h1>

          <p className="mt-2 text-slate-600">
            Stay updated about your complaints and activities.
          </p>
        </div>

        {/* Interactive Notifications */}
        <NotificationsList
          initialNotifications={notifications || []}
        />

      </div>
    </main>
  );
}