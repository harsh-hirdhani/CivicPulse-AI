
import { createClient } from "@/lib/supabase/client";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export async function authenticatedFetch(
  endpoint: string,
  options: RequestInit = {}
) {
  if (!API_BASE_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  const supabase = createClient();

  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    throw new Error(`Supabase error: ${error.message}`);
  }

  if (!session?.access_token) {
    throw new Error("No active login session found.");
  }

  const headers = new Headers(options.headers);

  headers.set("Authorization", `Bearer ${session.access_token}`);
  headers.set("Content-Type", "application/json");

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  let data: any;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      `FastAPI Error ${response.status}: Invalid server response.`
    );
  }

  if (!response.ok) {
    let errorMessage = "Unknown error";

    // NEW STANDARDIZED ERROR FORMAT
    if (typeof data.message === "string") {
      errorMessage = data.message;
    }

    // VALIDATION ERROR DETAILS
    if (Array.isArray(data.details)) {
      const details = data.details
        .map(
          (item: { field?: string; message?: string }) =>
            `${item.field || "Field"}: ${item.message || "Invalid value"}`
        )
        .join("\n");

      if (details) {
        errorMessage += `\n${details}`;
      }
    }

    // SUPPORT FOR OLD FASTAPI ERROR FORMAT
    else if (typeof data.detail === "string") {
      errorMessage = data.detail;
    }

    // SUPPORT FOR PYDANTIC VALIDATION FORMAT
    else if (Array.isArray(data.detail)) {
      errorMessage = data.detail
        .map(
          (item: {
            loc?: (string | number)[];
            msg?: string;
          }) => {
            const field = item.loc?.slice(1).join(".") || "Field";

            return `${field}: ${item.msg || "Invalid value"}`;
          }
        )
        .join("\n");
    }

    const errorCode = data.error_code
      ? `\nError Code: ${data.error_code}`
      : "";

    throw new Error(
      `FastAPI Error ${response.status}: ${errorMessage}${errorCode}`
    );
  }

  return new Response(JSON.stringify(data), {
    status: response.status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}
