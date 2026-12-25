"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authenticatedFetch } from "../../../../lib/api-auth";

type Props = {
  complaintId: string;
  currentStatus: string;
};

export default function StatusUpdateForm({
  complaintId,
  currentStatus,
}: Props) {
  const router = useRouter();

  const availableStatuses =
    currentStatus === "pending"
      ? [
          { value: "verified", label: "Verify Complaint" },
          { value: "rejected", label: "Reject Complaint" },
        ]
      : [];

  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success"
  );
  const [loading, setLoading] = useState(false);

  async function handleUpdate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!status) {
      setMessage("Please select a valid status.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const response = await authenticatedFetch(
        "/api/v1/admin/issues/status",
        {
          method: "PATCH",
          body: JSON.stringify({
            issue_id: complaintId,
            new_status: status,
            note: note.trim() || null,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.detail || "Unable to update complaint status."
        );
      }

      setMessage(
        `Complaint successfully ${
          status === "verified" ? "verified" : "rejected"
        }!`
      );

      setMessageType("success");
      setNote("");
      setStatus("");

      router.refresh();
    } catch (error: unknown) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to update complaint."
      );

      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleUpdate}
      className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 className="text-xl font-bold text-slate-900">
        Admin Complaint Verification
      </h2>

      <p className="mt-2 text-sm text-slate-500">
        Review the complaint and verify or reject it.
      </p>

      <label className="mt-5 block text-sm font-semibold text-slate-700">
        New Status
      </label>

      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        disabled={availableStatuses.length === 0 || loading}
        className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 disabled:bg-slate-100"
      >
        <option value="">Select status</option>

        {availableStatuses.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>

      <label className="mt-5 block text-sm font-semibold text-slate-700">
        Admin Verification Note
      </label>

      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={4}
        maxLength={1000}
        placeholder="Enter verification remarks..."
        disabled={loading || availableStatuses.length === 0}
        className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 disabled:bg-slate-100"
      />

      <p className="mt-1 text-right text-xs text-slate-400">
        {note.length}/1000 characters
      </p>

      {availableStatuses.length === 0 && (
        <p className="mt-4 text-sm text-amber-700">
          This complaint has already been reviewed or is no longer awaiting
          admin verification.
        </p>
      )}

      {message && (
        <p
          className={`mt-4 text-sm font-semibold ${
            messageType === "success"
              ? "text-green-700"
              : "text-red-600"
          }`}
        >
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || availableStatuses.length === 0 || !status}
        className="mt-5 rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Updating..." : "Submit Verification"}
      </button>
    </form>
  );
}