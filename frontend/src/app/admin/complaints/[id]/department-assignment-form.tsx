"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../../lib/supabase/client";

type Department = {
  id: string;
  name: string;
  description: string | null;
};

type Props = {
  issueId: string;
  currentDepartmentId: string | null;
};

export default function DepartmentAssignmentForm({
  issueId,
  currentDepartmentId,
}: Props) {
  const router = useRouter();
  const supabase = createClient();

  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState(
    currentDepartmentId ?? ""
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDepartments() {
      const { data, error } = await supabase
        .from("departments")
        .select("id, name, description")
        .eq("is_active", true)
        .order("name");

      if (error) {
        setError(error.message);
      } else {
        setDepartments(data ?? []);
      }

      setLoading(false);
    }

    loadDepartments();
  }, []);

  async function handleAssignment() {
    if (!selectedDepartment) {
      setError("Please select a department.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const { error: updateError } = await supabase
      .from("issues")
      .update({
        department_id: selectedDepartment,
        updated_at: new Date().toISOString(),
      })
      .eq("id", issueId);

    if (updateError) {
      setError(updateError.message);
      setSaving(false);
      return;
    }

    setMessage("Department assigned successfully.");
    setSaving(false);

    router.refresh();
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold text-slate-900">
        Department Assignment
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Assign this complaint to the appropriate government department.
      </p>

      <div className="mt-5">
        {loading ? (
          <p className="text-sm text-slate-500">
            Loading departments...
          </p>
        ) : departments.length === 0 ? (
          <p className="text-sm text-amber-600">
            No active departments found.
          </p>
        ) : (
          <>
            <label
              htmlFor="department"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Select Department
            </label>

            <select
              id="department"
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              disabled={saving}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">Choose a department</option>

              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>

            {selectedDepartment && (
              <p className="mt-2 text-sm text-slate-500">
                {
                  departments.find(
                    (department) => department.id === selectedDepartment
                  )?.description
                }
              </p>
            )}

            <button
              type="button"
              onClick={handleAssignment}
              disabled={saving || !selectedDepartment}
              className="mt-4 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Assigning..." : "Assign Department"}
            </button>
          </>
        )}

        {error && (
          <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {message && (
          <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {message}
          </p>
        )}
      </div>
    </section>
  );
}