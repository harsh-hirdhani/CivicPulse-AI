"use client";

import { useMemo, useState } from "react";
import EditDepartmentForm from "./edit-department-form";
import DeleteDepartmentButton from "./delete-department-button";

type Department = {
  id: string;
  name: string;
  description: string | null;
  contact_email: string | null;
  is_active: boolean;
  created_at: string;
};

type Props = {
  departments: Department[];
  complaintCounts: Record<string, number>;
};

export default function DepartmentFilters({
  departments,
  complaintCounts,
}: Props) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [assignmentFilter, setAssignmentFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");

  const filteredDepartments = useMemo(() => {
    let result = [...departments];

    const searchTerm = search.trim().toLowerCase();

    if (searchTerm) {
      result = result.filter((department) =>
        [
          department.name,
          department.description || "",
          department.contact_email || "",
        ]
          .join(" ")
          .toLowerCase()
          .includes(searchTerm)
      );
    }

    if (statusFilter === "active") {
      result = result.filter((department) => department.is_active);
    } else if (statusFilter === "inactive") {
      result = result.filter((department) => !department.is_active);
    }

    if (assignmentFilter === "assigned") {
      result = result.filter(
        (department) => (complaintCounts[department.id] || 0) > 0
      );
    } else if (assignmentFilter === "unassigned") {
      result = result.filter(
        (department) => (complaintCounts[department.id] || 0) === 0
      );
    }

    if (sortBy === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "name_desc") {
      result.sort((a, b) => b.name.localeCompare(a.name));
    } else if (sortBy === "complaints_high") {
      result.sort(
        (a, b) =>
          (complaintCounts[b.id] || 0) -
          (complaintCounts[a.id] || 0)
      );
    } else if (sortBy === "complaints_low") {
      result.sort(
        (a, b) =>
          (complaintCounts[a.id] || 0) -
          (complaintCounts[b.id] || 0)
      );
    }

    return result;
  }, [
    departments,
    complaintCounts,
    search,
    statusFilter,
    assignmentFilter,
    sortBy,
  ]);

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setAssignmentFilter("all");
    setSortBy("name");
  }

  return (
    <div>
      {/* Search and Filters */}
      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          Search and Filter Departments
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Search
            </label>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search departments..."
              className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Department Status
            </label>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">All Departments</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Complaint Assignment
            </label>
            <select
              value={assignmentFilter}
              onChange={(event) =>
                setAssignmentFilter(event.target.value)
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">All Departments</option>
              <option value="assigned">Has Complaints</option>
              <option value="unassigned">No Complaints</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="name">Name (A–Z)</option>
              <option value="name_desc">Name (Z–A)</option>
              <option value="complaints_high">
                Most Complaints
              </option>
              <option value="complaints_low">
                Fewest Complaints
              </option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            Showing{" "}
            <span className="font-bold text-slate-900">
              {filteredDepartments.length}
            </span>{" "}
            of {departments.length} departments
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Filtered Department List */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="text-lg font-bold text-slate-900">
            Department Directory
          </h2>
        </div>

        {filteredDepartments.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-semibold text-slate-700">
              No departments found
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredDepartments.map((department) => {
              const complaintCount =
                complaintCounts[department.id] || 0;

              return (
                <div
                  key={department.id}
                  className="flex flex-col justify-between gap-5 px-6 py-5 transition hover:bg-slate-50 md:flex-row md:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-base font-bold text-slate-900">
                        {department.name}
                      </h3>

                      <span
                        className={
                          department.is_active
                            ? "rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700"
                            : "rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700"
                        }
                      >
                        {department.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-slate-600">
                      {department.description ||
                        "No description available."}
                    </p>

                    <p className="mt-2 break-all text-sm text-slate-500">
                      {department.contact_email ||
                        "No contact email"}
                    </p>

                    <p className="mt-2 text-sm font-medium text-blue-700">
                      {complaintCount} assigned complaint(s)
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <EditDepartmentForm department={department} />

                    <DeleteDepartmentButton
                      departmentId={department.id}
                      departmentName={department.name}
                      complaintCount={complaintCount}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}