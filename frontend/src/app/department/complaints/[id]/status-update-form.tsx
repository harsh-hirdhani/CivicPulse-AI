
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../../lib/supabase/client";

type Props = {
  issueId: string;
  currentStatus: string;
};

export default function DepartmentStatusUpdateForm({
  issueId,
  currentStatus,
}: Props) {
  const router = useRouter();
  const supabase = createClient();

  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const nextStatus =
    currentStatus === "verified"
      ? "in_progress"
      : currentStatus === "in_progress"
        ? "resolved"
        : null;

  const handleUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!nextStatus) {
      setError("No further status update is available.");
      return;
    }

    if (note.trim().length > 1000) {
      setError("Note cannot exceed 1000 characters.");
      return;
    }

    setLoading(true);

    const { error: updateError } = await supabase.rpc(
      "update_department_issue_status",
      {
        p_issue_id: issueId,
        p_new_status: nextStatus,
        p_note: note.trim() || null,
      }
    );

    setLoading(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setMessage("Complaint status updated successfully.");
    setNote("");
    router.refresh();
  };

  if (!nextStatus) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
        <h2 className="font-bold text-slate-900">
          Status Update
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          {currentStatus === "resolved"
            ? "This complaint has already been resolved."
            : "This complaint is not currently eligible for a department status update."}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleUpdate}
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 className="text-lg font-bold text-slate-900">
        Update Complaint Status
      </h2>

      <div className="mt-4">
        <p className="text-sm text-slate-500">
          Current Status
        </p>
        <p className="mt-1 font-semibold text-slate-800">
          {currentStatus.replaceAll("_", " ").toUpperCase()}
        </p>
      </div>

      <div className="mt-4">
        <p className="text-sm text-slate-500">
          Next Status
        </p>
        <p className="mt-1 font-semibold text-blue-700">
          {nextStatus.replaceAll("_", " ").toUpperCase()}
        </p>
      </div>

      <div className="mt-5">
        <label
          htmlFor="department-note"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Progress Note (Optional)
        </label>

        <textarea
          id="department-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={1000}
          rows={4}
          placeholder="Describe the work completed or progress made..."
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <p className="mt-1 text-right text-xs text-slate-400">
          {note.length}/1000 characters
        </p>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {message && (
        <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-5 w-full rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading
          ? "Updating..."
          : `Change Status to ${nextStatus.replaceAll("_", " ").toUpperCase()}`}
      </button>
    </form>
  );
}
