"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "../../lib/supabase/client";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("error");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");

    if (fullName.trim().length < 3) {
      setMessage("Please enter your full name (at least 3 characters).");
      return;
    }

    if (!/^\d{10}$/.test(mobile)) {
      setMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    if (!acceptedTerms) {
      setMessage("Please accept the Terms and Conditions.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password: password,
       options: {
  emailRedirectTo: `${window.location.origin}/auth/callback`,
  data: {
    full_name: fullName.trim(),
    mobile,
  },
},
      });

      if (error) {
        throw error;
      }

      if (data.session) {
        setMessageType("success");
        setMessage(
          "Your CivicPulse AI account has been created successfully! You are now signed in."
        );
      } else {
        setMessageType("success");
        setMessage(
          "Registration successful! Please check your email and click the confirmation link to activate your account."
        );
      }

      setPassword("");
      setConfirmPassword("");
      setFullName("");
      setEmail("");
      setMobile("");
      setAcceptedTerms(false);

    } catch (error: unknown) {
      setMessageType("error");

      if (error instanceof Error) {
        setMessage(error.message);
      } else {
        setMessage("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12">
      <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">

        {/* LEFT BRANDING SECTION */}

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
              🌍
            </div>

            <h2 className="text-4xl font-extrabold leading-tight">
              Be Part of a
              <span className="block text-blue-400">
                Better Tomorrow.
              </span>
            </h2>

            <p className="mt-6 max-w-md leading-8 text-blue-200">
              Your voice matters. Join CivicPulse AI and help
              make communities cleaner, safer and smarter.
            </p>

            <div className="mt-10 space-y-5">
              {[
                "Report local civic problems",
                "Track complaint progress",
                "Contribute to smarter communities",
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

        {/* REGISTRATION FORM */}

        <section className="flex items-center justify-center p-7 sm:p-12">
          <div className="w-full max-w-md">

            <Link
              href="/"
              className="mb-8 inline-flex text-sm font-semibold text-slate-500 transition hover:text-blue-700"
            >
              ← Back to Home
            </Link>

            <div className="mb-7">
              <p className="font-bold uppercase tracking-widest text-blue-700">
                Join CivicPulse AI
              </p>

              <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900">
                Create Account
              </h2>

              <p className="mt-3 text-slate-500">
                Create your account and become part of the change.
              </p>
            </div>

            <form onSubmit={handleRegister} className="space-y-5">

              {/* FULL NAME */}

              <div>
                <label htmlFor="fullName" className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name
                </label>

                <input
                  id="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                  minLength={3}
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* EMAIL */}

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* MOBILE */}

              <div>
                <label htmlFor="mobile" className="mb-2 block text-sm font-semibold text-slate-700">
                  Mobile Number
                </label>

                <input
                  id="mobile"
                  type="tel"
                  inputMode="numeric"
                  placeholder="10-digit mobile number"
                  value={mobile}
                  onChange={(e) =>
                    setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  autoComplete="tel"
                  maxLength={10}
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* PASSWORD */}

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-700">
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Minimum 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-20 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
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

              {/* CONFIRM PASSWORD */}

              <div>
                <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold text-slate-700">
                  Confirm Password
                </label>

                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-20 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-blue-700"
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* TERMS */}

              <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-blue-700"
                />

                <span>
                  I agree to the{" "}
                  <span className="font-semibold text-blue-700">
                    Terms and Conditions
                  </span>{" "}
                  and Privacy Policy.
                </span>
              </label>

              {/* MESSAGE */}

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

              {/* SUBMIT */}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-blue-700 py-4 font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating Account..." : "Create Account →"}
              </button>

            </form>

            <p className="mt-8 text-center text-sm text-slate-600">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-blue-700 hover:underline"
              >
                Sign In
              </Link>
            </p>

            <p className="mt-8 text-center text-xs text-slate-400">
              © 2026 CivicPulse AI. All rights reserved.
            </p>

          </div>
        </section>
      </div>
    </main>
  );
}