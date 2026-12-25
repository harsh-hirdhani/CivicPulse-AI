
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../lib/supabase/client";

type Props = {
  departmentId: string;
  departmentName: string;
  complaintCount: number;
};

export default function DeleteDepartmentButton({
  departmentId,
  departmentName,
  complaintCount,
}: Props) {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleDelete() {
    setError("");
    setMessage("");

    if (complaintCount > 0) {
      setError(
        "This department has assigned complaints. Reassign them before deleting."
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${departmentName}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setLoading(true);

    const { data: deletedDepartments, error: deleteError } =
      await supabase
        .from("departments")
        .delete()
        .eq("id", departmentId)
        .select("id");

    setLoading(false);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    if (!deletedDepartments || deletedDepartments.length === 0) {
      setError(
        "Department was not deleted. Check your admin permissions or refresh the page."
      );
      return;
    }

    setMessage("Department deleted successfully!");
    router.refresh();
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleDelete}
        disabled={loading || complaintCount > 0}
        title={
          complaintCount > 0
            ? "Reassign complaints before deleting this department."
            : "Delete department"
        }
        className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Deleting..." : "Delete"}
      </button>

      {complaintCount > 0 && (
        <p className="mt-2 max-w-52 text-xs text-orange-700">
          Reassign {complaintCount} complaint(s) before deletion.
        </p>
      )}

      {error && (
        <p className="mt-2 max-w-64 text-xs text-red-600">
          {error}
        </p>
      )}

      {message && (
        <p className="mt-2 text-xs font-medium text-green-700">
          {message}
        </p>
      )}
    </div>
  );
}
