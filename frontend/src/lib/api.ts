
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export type BackendStatus = {
  success: boolean;
  message: string;
  backend: string;
  project: string;
};

export async function getBackendStatus(): Promise<BackendStatus> {
  if (!API_BASE_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/v1/status`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(
      `Backend request failed with status ${response.status}`
    );
  }

  return response.json();
}
