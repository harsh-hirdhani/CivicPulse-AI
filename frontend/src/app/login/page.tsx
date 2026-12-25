"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("error");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!email.trim() || !password.trim()) {
      setMessage("Please enter your email and password.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      // STEP 1: Authenticate user
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        throw error;
      }

      if (!data.user || !data.session) {
        throw new Error("Unable to create an authenticated session.");
      }

      // STEP 2: Fetch user's role
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        throw new Error(
          "Unable to find your account role. Please contact support."
        );
      }

      // STEP 3: Redirect according to role
      let dashboardRoute = "";

      switch (profile.role) {
        case "citizen":
          dashboardRoute = "/citizen/dashboard";
          break;

        case "admin":
          dashboardRoute = "/admin/dashboard";
          break;

        case "department":
          dashboardRoute = "/department/dashboard";
          break;

        default:
          await supabase.auth.signOut();
          throw new Error("Your account has an invalid role.");
      }

      // STEP 4: Navigate to dashboard
      router.replace(dashboardRoute);
      router.refresh();
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      if (errorMessage.toLowerCase().includes("email not confirmed")) {
        setMessage("Please verify your email address before logging in.");
      } else if (
        errorMessage.toLowerCase().includes("invalid login credentials")
      ) {
        setMessage("Incorrect email or password. Please try again.");
      } else {
        setMessage(errorMessage);
      }

      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">
        {/* LEFT SECTION */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-blue-950 p-12 text-white md:flex">
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-500 opacity-20 blur-3xl" />

          <div className="relative z-10">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl font-extrabold text-blue-800">
                C
              </div>

              <div>
                <h1 className="text-2xl font-extrabold">
                  CivicPulse <span className="text-blue-400">AI</span>
                </h1>

                <p className="text-sm text-blue-200">
                  Smarter Cities. Better Communities.
                </p>
              </div>
            </Link>
          </div>

          <div className="relative z-10">
            <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-800 text-4xl">
              🏙️
            </div>

            <h2 className="text-4xl font-extrabold leading-tight">
              Together, We Can Build
              <span className="block text-blue-400">Better Cities.</span>
            </h2>

            <p className="mt-6 max-w-md leading-8 text-blue-200">
              Join a smarter civic ecosystem. Report local problems,
              track their progress and contribute to meaningful
              community improvements.
            </p>

            <div className="mt-10 space-y-5">
              {[
                "AI-assisted civic issue detection",
                "Transparent complaint tracking",
                "Smarter departmental coordination",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-500 text-sm">
                    ✓
                  </span>
                  <span className="text-sm text-blue-100">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="relative z-10 text-xs text-blue-300">
            Making Cities Smarter, One Report at a Time.
          </p>
        </section>

        {/* RIGHT SECTION */}
        <section className="flex items-center justify-center p-7 sm:p-12">
          <div className="w-full max-w-md">
            <Link
              href="/"
              className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-700"
            >
              ← Back to Home
            </Link>

            <div className="mb-8">
              <p className="font-bold uppercase tracking-widest text-blue-700">
                Welcome Back
              </p>

              <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900">
                Sign In
              </h2>

              <p className="mt-3 text-slate-500">
                Access your CivicPulse AI account.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>

                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3.5 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3.5 pr-20 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-blue-700"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {message && (
                <div
                  role="status"
                  aria-live="polite"
                  className={
                    "rounded-xl border p-4 text-sm " +
                    (messageType === "success"
                      ? "border-green-200 bg-green-50 text-green-800"
                      : "border-red-200 bg-red-50 text-red-800")
                  }
                >
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-blue-700 py-4 font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing In..." : "Sign In →"}
              </button>
            </form>

            <div className="my-8 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200" />

              <span className="text-xs text-slate-400">
                NEW TO CIVICPULSE?
              </span>

              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <p className="text-center text-sm text-slate-600">
              Don't have an account?{" "}
              <Link
                href="/register"
                className="font-bold text-blue-700 hover:underline"
              >
                Create Account
              </Link>
            </p>

            <p className="mt-10 text-center text-xs text-slate-400">
              © 2026 CivicPulse AI. All rights reserved.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}