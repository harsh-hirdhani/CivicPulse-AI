
import { getBackendStatus } from "@/lib/api";

export default async function BackendTestPage() {
  let backendData = null;
  let errorMessage = "";

  try {
    backendData = await getBackendStatus();
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "Unable to connect to backend.";
  }

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-3xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-bold text-slate-900">
            CivicPulse AI
          </h1>

          <p className="mt-2 text-slate-600">
            Frontend and FastAPI Backend Connection Test
          </p>

          <div className="mt-8 rounded-xl bg-slate-100 p-6">
            <h2 className="text-xl font-semibold">
              Backend Connection Status
            </h2>

            {backendData ? (
              <div className="mt-4 space-y-3">
                <p className="font-semibold text-green-700">
                  Connected Successfully
                </p>

                <p>
                  <strong>Project:</strong> {backendData.project}
                </p>

                <p>
                  <strong>Backend:</strong> {backendData.backend}
                </p>

                <p>
                  <strong>Message:</strong> {backendData.message}
                </p>

                <p>
                  <strong>Status:</strong> Operational
                </p>
              </div>
            ) : (
              <div className="mt-4">
                <p className="font-semibold text-red-600">
                  Connection Failed
                </p>

                <p className="mt-2 text-sm text-slate-700">
                  {errorMessage}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
