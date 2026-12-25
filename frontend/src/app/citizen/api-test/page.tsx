"use client";

import { useState } from "react";
import { authenticatedFetch } from "@/lib/api-auth";

export default function ApiTestPage() {
  const [result, setResult] = useState("Not tested");
  const [loading, setLoading] = useState(false);

  async function testAPI() {
    setLoading(true);
    setResult("Testing...");

    try {
      const response = await authenticatedFetch("/api/v1/issues");
      const data = await response.json();

      setResult(JSON.stringify(data, null, 2));
    } catch (error) {
      setResult(
        error instanceof Error ? error.message : "Unknown error"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-10">
      <h1 className="mb-5 text-2xl font-bold">
        CivicPulse AI - API Security Test
      </h1>

      <button
        onClick={testAPI}
        disabled={loading}
        className="rounded-lg bg-blue-700 px-6 py-3 font-bold text-white"
      >
        {loading ? "Testing..." : "Test Authenticated API"}
      </button>

      <pre className="mt-6 overflow-auto rounded-lg bg-white p-5 text-sm">
        {result}
      </pre>
    </main>
  );
}