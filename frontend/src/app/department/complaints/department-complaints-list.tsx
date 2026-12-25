
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Issue = {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: string;
  status: string;
  address: string | null;
  created_at: string;
};

type Props = {
  complaints: Issue[];
};

const severityColors: Record<string, string> = {
  low: "bg-green-100 text-green-800",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-orange-100 text-orange-800",
  critical: "bg-red-100 text-red-800",
};

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  verified: "bg-blue-100 text-blue-800",
  in_progress: "bg-purple-100 text-purple-800",
  resolved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

const priorityOrder: Record<string, number> = {
  critical: 1,
  high: 2,
  medium: 3,
  low: 4,
};

export default function DepartmentComplaintsList({
  complaints,
}: Props) {
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("priority");

  const filteredComplaints = useMemo(() => {
    let result = complaints.filter((complaint) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        complaint.title.toLowerCase().includes(searchText) ||
        complaint.description.toLowerCase().includes(searchText) ||
        (complaint.address || "").toLowerCase().includes(searchText);

      const matchesSeverity =
        severity === "all" ||
        complaint.severity.toLowerCase() === severity;

      const matchesStatus =
        status === "all" || complaint.status === status;

      return matchesSearch && matchesSeverity && matchesStatus;
    });

    result = [...result].sort((a, b) => {
      if (sort === "priority") {
        const priorityDifference =
          (priorityOrder[a.severity.toLowerCase()] || 5) -
          (priorityOrder[b.severity.toLowerCase()] || 5);

        if (priorityDifference !== 0) {
          return priorityDifference;
        }

        return (
          new Date(a.created_at).getTime() -
          new Date(b.created_at).getTime()
        );
      }

      if (sort === "newest") {
        return (
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
        );
      }

      if (sort === "oldest") {
        return (
          new Date(a.created_at).getTime() -
          new Date(b.created_at).getTime()
        );
      }

      return a.title.localeCompare(b.title);
    });

    return result;
  }, [complaints, search, severity, status, sort]);

  const urgentCount = complaints.filter(
    (complaint) =>
      ["high", "critical"].includes(complaint.severity.toLowerCase()) &&
      !["resolved", "rejected"].includes(complaint.status)
  ).length;

  const criticalCount = complaints.filter(
    (complaint) =>
      complaint.severity.toLowerCase() === "critical" &&
      !["resolved", "rejected"].includes(complaint.status)
  ).length;

  const clearFilters = () => {
    setSearch("");
    setSeverity("all");
    setStatus("all");
    setSort("priority");
  };

  return (
    <>
      {/* Priority Summary */}
      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm font-medium text-red-700">
            Critical Complaints
          </p>
          <p className="mt-2 text-3xl font-bold text-red-800">
            {criticalCount}
          </p>
        </div>

        <div className="rounded-xl border border-orange-200 bg-orange-50 p-5">
          <p className="text-sm font-medium text-orange-700">
            Urgent Complaints
          </p>
          <p className="mt-2 text-3xl font-bold text-orange-800">
            {urgentCount}
          </p>
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">
          <p className="text-sm font-medium text-blue-700">
            Filtered Results
          </p>
          <p className="mt-2 text-3xl font-bold text-blue-800">
            {filteredComplaints.length}
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">
          Search and Prioritize Complaints
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Search
            </label>
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title, description, address..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Severity
            </label>
            <select
              value={severity}
              onChange={(event) => setSeverity(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Status
            </label>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Sort By
            </label>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="priority">Highest Priority First</option>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="title">Title A–Z</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            Showing {filteredComplaints.length} of {complaints.length} complaints
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Clear Filters
          </button>
        </div>
      </section>

      {/* Complaint Table */}
      <section className="mt-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900">
            Assigned Complaints
          </h2>

          <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
            {filteredComplaints.length} Records
          </span>
        </div>

        {filteredComplaints.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <h3 className="text-lg font-semibold text-slate-700">
              No matching complaints
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Try changing your search or filter settings.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-5 py-4">Complaint</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Severity</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredComplaints.map((complaint) => (
                  <tr key={complaint.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <Link
                        href={`/department/complaints/${complaint.id}`}
                        className="font-semibold text-blue-700 hover:underline"
                      >
                        {complaint.title}
                      </Link>

                      <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                        {complaint.address || "Address not provided"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {complaint.category}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          severityColors[complaint.severity.toLowerCase()] ||
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {complaint.severity}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusColors[complaint.status] ||
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {complaint.status.replaceAll("_", " ")}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-500">
                      {new Date(complaint.created_at).toLocaleDateString("en-IN")}
                    </td>

                    <td className="px-5 py-4">
                      <Link
                        href={`/department/complaints/${complaint.id}`}
                        className="whitespace-nowrap rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        View Details →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
