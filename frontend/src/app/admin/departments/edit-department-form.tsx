"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../lib/supabase/client";

type Department = {
  id: string;
  name: string;
  description: string | null;
  contact_email: string | null;
  is_active: boolean;
};

type Props = {
  department: Department;
};

export default function EditDepartmentForm({ department }: Props) {
  const router = useRouter();
  const supabase = createClient();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(department.name);
  const [description, setDescription] = useState(
    department.description || ""
  );
  const [contactEmail, setContactEmail] = useState(
    department.contact_email || ""
  );
  const [isActive, setIsActive] = useState(department.is_active);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setError("");

    const cleanName = name.trim();
    const cleanEmail = contactEmail.trim();

    if (cleanName.length < 3) {
      setError("Department name must contain at least 3 characters.");
      return;
    }

    if (
      cleanEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {
      setError("Please enter a valid contact email.");
      return;
    }

    setLoading(true);

    const { error: updateError } = await supabase
      .from("departments")
      .update({
        name: cleanName,
        description: description.trim() || null,
        contact_email: cleanEmail || null,
        is_active: isActive,
        updated_at: new Date().toISOString(),
      })
      .eq("id", department.id);

    setLoading(false);

    if (updateError) {
      setError(
        updateError.code === "23505"
          ? "A department with this name already exists."
          : updateError.message
      );
      return;
    }

    setMessage("Department updated successfully!");
    setIsEditing(false);
    router.refresh();
  }

  return (
    <div>
      {!isEditing ? (
        <button
          type="button"
          onClick={() => {
            setName(department.name);
            setDescription(department.description || "");
            setContactEmail(department.contact_email || "");
            setIsActive(department.is_active);
            setMessage("");
            setError("");
            setIsEditing(true);
          }}
          className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
        >
          Edit Department
        </button>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-4 w-full space-y-3 rounded-lg border border-slate-200 bg-white p-4 md:max-w-md"
        >
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Department Name
            </label>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              maxLength={100}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Description
            </label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              maxLength={500}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Contact Email
            </label>
            <input
              type="email"
              value={contactEmail}
              onChange={(event) => setContactEmail(event.target.value)}
              maxLength={255}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
              className="h-4 w-4"
            />
            Department is active
          </label>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setIsEditing(false);
                setError("");
                setMessage("");
              }}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {message && (
        <p className="mt-2 text-sm font-medium text-green-700">
          {message}
        </p>
      )}
    </div>
  );
}