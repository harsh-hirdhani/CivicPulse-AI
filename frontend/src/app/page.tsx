"use client";

import { useEffect, useState } from "react";

interface CityStats {
  total: number;
  resolved: number;
  active: number;
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  const [stats, setStats] = useState<CityStats>({
    total: 0,
    resolved: 0,
    active: 0,
  });

  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(false);

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    console.log("CivicPulse homepage mounted.");
    console.log("Homepage API URL:", apiUrl);

    if (!apiUrl) {
      console.error("NEXT_PUBLIC_API_URL is missing.");
      setStatsError(true);
      setStatsLoading(false);
      return;
    }

    const fetchStats = async () => {
      try {
        const endpoint = `${apiUrl.replace(/\/$/, "")}/api/v1/public/stats`;

        console.log("Fetching homepage statistics:", endpoint);

        const response = await fetch(endpoint);

        console.log("Statistics HTTP status:", response.status);

        if (!response.ok) {
          throw new Error(`Statistics API returned ${response.status}`);
        }

        const data = await response.json();

        console.log("Homepage statistics response:", data);

        if (
          !data.success ||
          typeof data.stats?.total !== "number" ||
          typeof data.stats?.resolved !== "number" ||
          typeof data.stats?.active !== "number"
        ) {
          throw new Error("Invalid statistics response.");
        }

        setStats({
          total: data.stats.total,
          resolved: data.stats.resolved,
          active: data.stats.active,
        });

        setStatsError(false);
      } catch (error) {
        console.error("Failed to load homepage statistics:", error);
        setStatsError(true);
      } finally {
        setStatsLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statValue = (value: number) => {
    if (statsLoading) return "...";
    if (statsError) return "--";
    return value.toLocaleString("en-IN");
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">

      {/* NAVIGATION */}
      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          <a href="#" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-700 text-xl font-bold text-white">
              C
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                CivicPulse <span className="text-blue-700">AI</span>
              </h1>
              <p className="text-xs text-slate-500">
                Smarter Cities. Better Communities.
              </p>
            </div>
          </a>

          <div className="hidden items-center gap-8 text-sm font-medium md:flex">
            <a href="#home" className="hover:text-blue-700">Home</a>
            <a href="#how-it-works" className="hover:text-blue-700">How It Works</a>
            <a href="#features" className="hover:text-blue-700">Features</a>
            <a href="#issues" className="hover:text-blue-700">Explore Issues</a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <a href="/login" className="rounded-lg px-4 py-2 font-semibold hover:bg-slate-100">
              Login
            </a>
            <a href="/register" className="rounded-lg bg-blue-700 px-5 py-2.5 font-semibold text-white shadow-md transition hover:bg-blue-800">
              Get Started
            </a>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg border px-3 py-2 md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            ☰
          </button>
        </div>

        {menuOpen && (
          <div className="flex flex-col gap-4 border-t bg-white px-6 py-5 text-sm font-medium md:hidden">
            <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
            <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How It Works</a>
            <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
            <a href="#issues" onClick={() => setMenuOpen(false)}>Explore Issues</a>
            <a href="/login">Login</a>
            <a href="/register" className="font-bold text-blue-700">Get Started</a>
          </div>
        )}
      </nav>

      {/* HERO SECTION */}
      <section id="home" className="relative overflow-hidden bg-white">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-100 opacity-60 blur-3xl" />
        <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-teal-100 opacity-50 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 py-24 md:grid-cols-2 md:py-32">

          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
              <span className="h-2 w-2 rounded-full bg-teal-500" />
              AI-Powered Civic Intelligence
            </div>

            <h2 className="text-5xl font-extrabold leading-tight tracking-tight md:text-6xl">
              Building Better Cities
              <span className="block text-blue-700">
                Starts With You.
              </span>
            </h2>

            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
              Report civic problems, track their progress and help create
              cleaner, safer and smarter communities with AI-powered
              civic intelligence.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a href="/register" className="rounded-xl bg-blue-700 px-7 py-4 font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-blue-800">
                Report an Issue →
              </a>

              <a href="#issues" className="rounded-xl border border-slate-300 bg-white px-7 py-4 font-bold transition hover:border-blue-700 hover:text-blue-700">
                Explore Issues
              </a>
            </div>

            <div className="mt-10 flex items-center gap-3 text-sm text-slate-500">
              <span className="text-xl text-teal-600">✓</span>
              Transparent reporting. Smarter resolution.
            </div>
          </div>

          {/* HERO VISUAL */}
          <div className="relative">
            <div className="rounded-3xl border border-slate-200 bg-slate-100 p-5 shadow-2xl">
              <div className="rounded-2xl bg-white p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">Civic Intelligence</p>
                    <h3 className="mt-1 text-xl font-bold">City Overview</h3>
                  </div>
                  <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
                    AI ENABLED
                  </span>
                </div>

                {/* LIVE CITY STATISTICS */}
                <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

                  <div className="rounded-xl bg-blue-50 p-4">
                    <p className="text-sm text-slate-500">Issue Reports</p>
                    <p className="mt-2 text-3xl font-extrabold text-blue-700">
                      {statValue(stats.total)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Total reports
                    </p>
                  </div>

                  <div className="rounded-xl bg-teal-50 p-4">
                    <p className="text-sm text-slate-500">Resolved Issues</p>
                    <p className="mt-2 text-3xl font-extrabold text-teal-700">
                      {statValue(stats.resolved)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Successfully resolved
                    </p>
                  </div>

                  <div className="rounded-xl bg-amber-50 p-4">
                    <p className="text-sm text-slate-500">Active Reports</p>
                    <p className="mt-2 text-3xl font-extrabold text-amber-700">
                      {statValue(stats.active)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Awaiting resolution
                    </p>
                  </div>

                </div>

                {statsError && (
                  <p className="mt-3 text-xs text-red-600">
                    Unable to load live statistics. Please try again later.
                  </p>
                )}

                <div className="mt-5 rounded-xl border border-slate-200 p-5">
                  <h4 className="font-bold">Smart Issue Monitoring</h4>

                  <div className="mt-5 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-xl">⚠</div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold">Road Damage</p>
                        <p className="text-xs text-slate-500">AI-assisted classification</p>
                      </div>
                      <span className="text-xs font-semibold text-red-600">High</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-xl">💧</div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold">Water Leakage</p>
                        <p className="text-xs text-slate-500">AI-assisted classification</p>
                      </div>
                      <span className="text-xs font-semibold text-amber-600">Medium</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-xl">♻</div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold">Waste Management</p>
                        <p className="text-xs text-slate-500">AI-assisted classification</p>
                      </div>
                      <span className="text-xs font-semibold text-green-600">Normal</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-900 p-4 text-white">
                  <div>
                    <p className="text-sm font-semibold">CivicPulse AI</p>
                    <p className="mt-1 text-xs text-slate-300">Making cities smarter, one report at a time.</p>
                  </div>
                  <span className="text-2xl">✦</span>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-6 -left-5 rounded-xl border bg-white p-4 shadow-xl">
              <p className="text-xs font-semibold text-slate-500">SMARTER GOVERNANCE</p>
              <p className="mt-1 font-bold text-blue-700">Powered by AI</p>
            </div>
          </div>

        </div>
      </section>

      {/* STATISTICS */}
      <section className="border-y border-slate-200 bg-slate-50 py-12">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 text-center md:grid-cols-4">
          {[
            ["01", "Report Issues"],
            ["02", "AI Analysis"],
            ["03", "Track Progress"],
            ["04", "Verify Resolution"],
          ].map(([number, title]) => (
            <div key={number}>
              <p className="text-3xl font-extrabold text-blue-700">{number}</p>
              <p className="mt-2 text-sm font-semibold text-slate-600">{title}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-bold uppercase tracking-widest text-blue-700">
              Simple Process
            </p>
            <h2 className="mt-4 text-4xl font-extrabold">
              How CivicPulse AI Works
            </h2>
            <p className="mt-5 leading-7 text-slate-500">
              From reporting a civic problem to verifying its resolution,
              every step is designed to be transparent.
            </p>
          </div>

          <div className="mt-16 grid gap-8 md:grid-cols-4">
            {[
              ["01", "Report an Issue", "Submit a complaint with photos, description and location.", "📸"],
              ["02", "AI Analysis", "AI helps classify the issue and recommend its priority.", "🤖"],
              ["03", "Department Action", "The relevant department reviews and works on the issue.", "🏢"],
              ["04", "Verified Resolution", "Track progress and provide feedback after resolution.", "✓"],
            ].map(([number, title, description, icon]) => (
              <div key={number} className="rounded-2xl border border-slate-200 bg-slate-50 p-7 transition hover:-translate-y-2 hover:shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="text-4xl">{icon}</span>
                  <span className="text-3xl font-extrabold text-blue-200">{number}</span>
                </div>
                <h3 className="mt-8 text-xl font-bold">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-500">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="bg-slate-50 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <p className="font-bold uppercase tracking-widest text-blue-700">Our Technology</p>
            <h2 className="mt-4 text-4xl font-extrabold">Intelligence Behind Every Report</h2>
            <p className="mt-5 text-slate-500">
              Technology that helps communities and departments work together.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {[
              ["🤖", "AI Issue Detection", "Analyse submitted images and descriptions to assist with identifying civic problems."],
              ["📍", "Smart Location Mapping", "Visualise reported issues geographically and identify local problem hotspots."],
              ["🔎", "Duplicate Detection", "Identify potentially similar reports to help administrators review duplicate submissions."],
              ["⚡", "Severity Analysis", "Assist in assessing urgency so important problems can receive timely attention."],
              ["📊", "Civic Analytics", "Understand complaint trends, resolution progress and department performance."],
              ["🔔", "Live Notifications", "Keep citizens informed about complaint updates and resolution progress."],
            ].map(([icon, title, description]) => (
              <div key={title} className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <div className="text-3xl">{icon}</div>
                <h3 className="mt-5 text-xl font-bold">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-500">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EXPLORE ISSUES */}
      <section id="issues" className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="rounded-3xl bg-blue-900 px-8 py-16 text-center text-white md:px-20">
            <p className="font-bold uppercase tracking-widest text-blue-200">
              Your City. Your Voice.
            </p>
            <h2 className="mt-5 text-4xl font-extrabold">
              Every Report Can Make a Difference.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl leading-8 text-blue-100">
              Be part of a smarter civic ecosystem. Report problems,
              follow their progress and help build better communities.
            </p>
            <a href="/register" className="mt-9 inline-block rounded-xl bg-white px-8 py-4 font-bold text-blue-900 transition hover:bg-blue-50">
              Get Started Today →
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 py-12 text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-6 md:flex-row">
          <div>
            <h2 className="text-2xl font-extrabold text-white">
              CivicPulse <span className="text-blue-400">AI</span>
            </h2>
            <p className="mt-3 text-sm text-slate-400">
              Making Cities Smarter, One Report at a Time.
            </p>
          </div>

          <div className="text-sm leading-8 text-slate-400">
            <p>Built for smarter civic communities.</p>
            <p>AI-assisted. Citizen-focused. Transparent.</p>
            <p className="mt-3">© 2026 CivicPulse AI. All rights reserved.</p>
          </div>
        </div>
      </footer>

    </main>
  );
}