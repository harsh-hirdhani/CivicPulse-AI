import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../../../lib/supabase/server";
import PasswordForm from "./password-form";

export default async function SecuritySettingsPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    throw new Error("Unable to load account information.");
  }

  if (profile.role !== "citizen") {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/citizen/dashboard"
          className="mb-6 inline-block font-semibold text-blue-700 hover:text-blue-900"
        >
          ← Back to Dashboard
        </Link>

        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
            Account Management
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
            Security Settings
          </h1>

          <p className="mt-2 text-slate-500">
            Manage your password and keep your CivicPulse AI account secure.
          </p>
        </div>

        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-2xl">
              🔐
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Account Security
              </h2>
              <p className="text-sm text-slate-500">
                Signed in as {profile.full_name}
              </p>
            </div>
          </div>
        </div>

        <PasswordForm />

        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="font-bold text-amber-900">
            Security Recommendations
          </h2>

          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-amber-800">
            <li>Use a strong and unique password.</li>
            <li>Never share your password with anyone.</li>
            <li>Avoid using personal information in passwords.</li>
            <li>Always log out when using a shared computer.</li>
          </ul>
        </div>
      </div>
    </main>
  );
}