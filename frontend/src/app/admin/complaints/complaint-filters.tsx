"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "../../../lib/supabase/client";
import { authenticatedFetch } from "../../../lib/api-auth";

type Department = {
  name: string;
};

type DepartmentRecommendation = {
  recommended_department: {
    department_name: string;
    department_id: string;
  };
  severity: {
    level: string;
    score: number;
    priority: string;
  };
  manual_review_required: boolean;
  explanation: string;
  advisory: boolean;
};

type Complaint = {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: string;
  status: string;
  address: string | null;
  created_at: string;
  department_id: string | null;
  department: Department | Department[] | null;
};

type Props = {
  complaints: Complaint[];
};

type RecommendationResult = {
  recommendation: DepartmentRecommendation;
  category_used: string;
  assignment_updated: boolean;
};

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  verified: "bg-blue-100 text-blue-800",
  in_progress: "bg-purple-100 text-purple-800",
  resolved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

const severityRank: Record<string, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

const severityColors: Record<string, string> = {
  critical: "bg-red-100 text-red-800",
  high: "bg-orange-100 text-orange-800",
  medium: "bg-yellow-100 text-yellow-800",
  low: "bg-green-100 text-green-800",
};

export default function ComplaintFilters({ complaints }: Props) {
  const router = useRouter();
  const supabase = createClient();

  // Search and filter states
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [severity, setSeverity] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Bulk management state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState("");
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkMessage, setBulkMessage] = useState("");

  // AI department recommendation state
  const [recommendations, setRecommendations] = useState<
    Record<string, RecommendationResult>
  >({});

  const [recommendationLoadingId, setRecommendationLoadingId] =
    useState<string | null>(null);

  const [recommendationErrors, setRecommendationErrors] = useState<
    Record<string, string>
  >({});

  // Get department name safely
  function getDepartmentName(complaint: Complaint) {
    if (!complaint.department) {
      return null;
    }

    if (Array.isArray(complaint.department)) {
      return complaint.department[0]?.name ?? null;
    }

    return complaint.department.name;
  }

  // Generate AI department recommendation
  async function getAIRecommendation(complaint: Complaint) {
    setRecommendationLoadingId(complaint.id);

    setRecommendationErrors((previous) => ({
      ...previous,
      [complaint.id]: "",
    }));

    try {
      const response = await authenticatedFetch(
        "/api/v1/admin/issues/recommend-department",
        {
          method: "POST",
          body: JSON.stringify({
            issue_id: complaint.id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.message ||
            "Unable to generate department recommendation."
        );
      }

      const recommendation = data.recommendation;

      if (
        !recommendation ||
        !recommendation.recommended_department
      ) {
        throw new Error("Invalid recommendation received from AI Engine.");
      }

      setRecommendations((previous) => ({
        ...previous,
        [complaint.id]: {
          recommendation,
          category_used: data.category_used,
          assignment_updated: data.assignment_updated,
        },
      }));
    } catch (error) {
      setRecommendationErrors((previous) => ({
        ...previous,
        [complaint.id]:
          error instanceof Error
            ? error.message
            : "Unknown recommendation error.",
      }));
    } finally {
      setRecommendationLoadingId(null);
    }
  }

  // Reset page when filters or sorting change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, status, category, severity, sortBy, pageSize]);

  // Filter and sort complaints
  const filteredComplaints = useMemo(() => {
    const filtered = complaints.filter((complaint) => {
      const searchText = search.trim().toLowerCase();

      const departmentName =
        getDepartmentName(complaint)?.toLowerCase() ?? "";

      const matchesSearch =
        !searchText ||
        complaint.title.toLowerCase().includes(searchText) ||
        complaint.description.toLowerCase().includes(searchText) ||
        (complaint.address || "").toLowerCase().includes(searchText) ||
        departmentName.includes(searchText);

      const matchesStatus =
        status === "all" || complaint.status === status;

      const matchesCategory =
        category === "all" || complaint.category === category;

      const matchesSeverity =
        severity === "all" || complaint.severity === severity;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory &&
        matchesSeverity
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return (
            new Date(a.created_at).getTime() -
            new Date(b.created_at).getTime()
          );

        case "highest_severity":
          return (
            (severityRank[b.severity] || 0) -
            (severityRank[a.severity] || 0)
          );

        case "lowest_severity":
          return (
            (severityRank[a.severity] || 0) -
            (severityRank[b.severity] || 0)
          );

        case "newest":
        default:
          return (
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime()
          );
      }
    });
  }, [complaints, search, status, category, severity, sortBy]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredComplaints.length / pageSize);

  const startIndex = (currentPage - 1) * pageSize;

  const paginatedComplaints = filteredComplaints.slice(
    startIndex,
    startIndex + pageSize
  );

  const startItem =
    filteredComplaints.length === 0 ? 0 : startIndex + 1;

  const endItem = Math.min(
    startIndex + pageSize,
    filteredComplaints.length
  );

  // Keep current page valid
  useEffect(() => {
    if (totalPages === 0 && currentPage !== 1) {
      setCurrentPage(1);
    } else if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Navigate between pages
  function goToPage(page: number) {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  }

  // Select or deselect an individual complaint
  function toggleComplaintSelection(id: string) {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );

    setBulkMessage("");
  }

  // Select or deselect all complaints on current page
  function toggleSelectCurrentPage() {
    const currentPageIds = paginatedComplaints.map(
      (complaint) => complaint.id
    );

    const allSelected =
      currentPageIds.length > 0 &&
      currentPageIds.every((id) => selectedIds.includes(id));

    if (allSelected) {
      setSelectedIds((previous) =>
        previous.filter((id) => !currentPageIds.includes(id))
      );
    } else {
      setSelectedIds((previous) =>
        Array.from(new Set([...previous, ...currentPageIds]))
      );
    }

    setBulkMessage("");
  }

  // Clear selections
  function clearSelection() {
    setSelectedIds([]);
    setBulkMessage("");
  }

  // Apply status to selected complaints
  async function applyBulkStatus() {
    if (!bulkStatus || selectedIds.length === 0) {
      setBulkMessage(
        "Please select complaints and a new status."
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to change the status of ${selectedIds.length} selected complaints to ${bulkStatus.replace("_", " ").toUpperCase()}?`
    );

    if (!confirmed) return;

    setBulkLoading(true);
    setBulkMessage("");

    const complaintsToUpdate = complaints.filter(
      (complaint) =>
        selectedIds.includes(complaint.id) &&
        complaint.status !== bulkStatus
    );

    if (complaintsToUpdate.length === 0) {
      setBulkMessage(
        "All selected complaints already have this status."
      );
      setBulkLoading(false);
      return;
    }

    const successfulIds: string[] = [];
    const failedIds: string[] = [];

    for (const complaint of complaintsToUpdate) {
      const { error } = await supabase
        .from("issues")
        .update({
          status: bulkStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", complaint.id);

      if (error) {
        failedIds.push(complaint.id);
      } else {
        successfulIds.push(complaint.id);
      }
    }

    setSelectedIds((previous) =>
      previous.filter((id) => !successfulIds.includes(id))
    );

    setBulkStatus("");
    setBulkLoading(false);

    if (failedIds.length === 0) {
      setBulkMessage(
        `Successfully updated ${successfulIds.length} complaints.`
      );
    } else {
      setBulkMessage(
        `${successfulIds.length} updated successfully. ${failedIds.length} failed.`
      );
    }

    router.refresh();
  }

  // Categories
  const categories = Array.from(
    new Set(complaints.map((complaint) => complaint.category))
  );

  // Check whether every complaint on current page is selected
  const allCurrentPageSelected =
    paginatedComplaints.length > 0 &&
    paginatedComplaints.every((complaint) =>
      selectedIds.includes(complaint.id)
    );

  // Clear all filters and sorting
  function clearFilters() {
    setSearch("");
    setStatus("all");
    setCategory("all");
    setSeverity("all");
    setSortBy("newest");
    setCurrentPage(1);
    setPageSize(5);
  }

  return (
    <>
      {/* Search and Filters */}
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="md:col-span-2 lg:col-span-4">
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Search Complaints
          </label>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, description, location or department..."
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* Status Filter */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Filter by Status
          </label>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending Review</option>
            <option value="verified">Verified</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* Category Filter */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Filter by Category
          </label>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
          >
            <option value="all">All Categories</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {/* Severity Filter */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Filter by Severity
          </label>

          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {/* Sorting */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Sort Complaints
          </label>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="highest_severity">
              Highest Severity First
            </option>
            <option value="lowest_severity">
              Lowest Severity First
            </option>
          </select>
        </div>

        {/* Clear Filters */}
        <div className="flex items-end md:col-span-2 lg:col-span-4">
          <button
            type="button"
            onClick={clearFilters}
            className="w-full rounded-xl border border-slate-300 px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Clear Filters & Sorting
          </button>
        </div>
      </div>

      {/* Results Header */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <h3 className="font-bold text-slate-900">
          Matching Complaints
        </h3>

        <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
          {filteredComplaints.length} / {complaints.length} Complaints
        </span>
      </div>

      {/* Page Size */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Showing {startItem}–{endItem} of {filteredComplaints.length} complaints
        </p>

        <div className="flex items-center gap-2">
          <label
            htmlFor="pageSize"
            className="text-sm font-medium text-slate-700"
          >
            Show:
          </label>

          <select
            id="pageSize"
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>
      </div>

      {/* Bulk Complaint Management */}
      <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900">
              Bulk Complaint Management
            </h3>

            <p className="mt-1 text-sm text-slate-600">
              Select multiple complaints and update their status together.
            </p>
          </div>

          <span className="rounded-full bg-blue-600 px-4 py-2 text-sm font-bold text-white">
            {selectedIds.length} Selected
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={allCurrentPageSelected}
              onChange={toggleSelectCurrentPage}
              disabled={paginatedComplaints.length === 0}
              className="h-4 w-4 accent-blue-600"
            />

            Select All on Current Page
          </label>

          <button
            type="button"
            onClick={clearSelection}
            disabled={selectedIds.length === 0 || bulkLoading}
            className="text-sm font-semibold text-red-600 hover:text-red-800 disabled:opacity-40"
          >
            Clear Selection
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <select
            value={bulkStatus}
            onChange={(e) => setBulkStatus(e.target.value)}
            disabled={bulkLoading}
            className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
          >
            <option value="">Choose New Status</option>
            <option value="pending">Pending Review</option>
            <option value="verified">Verified</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>

          <button
            type="button"
            onClick={applyBulkStatus}
            disabled={
              selectedIds.length === 0 ||
              !bulkStatus ||
              bulkLoading
            }
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {bulkLoading ? "Updating..." : "Apply to Selected"}
          </button>
        </div>

        {bulkMessage && (
          <div
            role="status"
            className="mt-4 rounded-lg border border-blue-200 bg-white p-3 text-sm font-medium text-slate-700"
          >
            {bulkMessage}
          </div>
        )}
      </div>

      {/* Empty State */}
      {filteredComplaints.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-4xl">🔎</p>

          <h3 className="mt-4 text-lg font-bold text-slate-800">
            No matching complaints
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Try changing your search or filters.
          </p>

          <button
            onClick={clearFilters}
            className="mt-4 font-semibold text-blue-600 hover:text-blue-800"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <>
          {/* Complaint Cards */}
          <div className="mt-6 space-y-4">
            {paginatedComplaints.map((complaint) => {
              const departmentName = getDepartmentName(complaint);
              const aiResult = recommendations[complaint.id];
              const aiError = recommendationErrors[complaint.id];
              const isLoading =
                recommendationLoadingId === complaint.id;

              return (
                <div
                  key={complaint.id}
                  className={`rounded-xl border p-5 transition hover:shadow-md ${
                    selectedIds.includes(complaint.id)
                      ? "border-blue-400 bg-blue-50/50"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(complaint.id)}
                        onChange={() =>
                          toggleComplaintSelection(complaint.id)
                        }
                        aria-label={`Select complaint: ${complaint.title}`}
                        className="mt-1 h-5 w-5 cursor-pointer accent-blue-600"
                      />

                      <div>
                        <h3 className="text-lg font-bold text-slate-900">
                          {complaint.title}
                        </h3>

                        <p className="mt-2 text-sm text-slate-600">
                          {complaint.description}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        statusColors[complaint.status] ||
                        "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {complaint.status.replace("_", " ").toUpperCase()}
                    </span>
                  </div>

                  {/* Complaint Information */}
                  <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-5">
                    <div>
                      <p className="text-slate-400">Category</p>

                      <p className="mt-1 font-semibold text-slate-800">
                        {complaint.category}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-400">Severity</p>

                      <span
                        className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                          severityColors[complaint.severity] ||
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {complaint.severity.toUpperCase()}
                      </span>
                    </div>

                    <div>
                      <p className="text-slate-400">Location</p>

                      <p className="mt-1 font-semibold text-slate-800">
                        {complaint.address || "Not provided"}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-400">Department</p>

                      {departmentName ? (
                        <span className="mt-1 inline-flex rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-800">
                          {departmentName}
                        </span>
                      ) : (
                        <span className="mt-1 inline-flex rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800">
                          Unassigned
                        </span>
                      )}
                    </div>

                    <div>
                      <p className="text-slate-400">Submitted</p>

                      <p className="mt-1 font-semibold text-slate-800">
                        {new Date(
                          complaint.created_at
                        ).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                  </div>

                  {/* AI Department Recommendation */}
                  <div className="mt-5 rounded-xl border border-fuchsia-200 bg-fuchsia-50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h4 className="font-bold text-fuchsia-950">
                          AI Department Recommendation
                        </h4>

                        <p className="mt-1 text-xs text-fuchsia-800">
                          AI-assisted department routing and priority assessment.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => getAIRecommendation(complaint)}
                        disabled={isLoading}
                        className="rounded-lg bg-fuchsia-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-fuchsia-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isLoading
                          ? "Analyzing..."
                          : aiResult
                            ? "Refresh Recommendation"
                            : "Get AI Recommendation"}
                      </button>
                    </div>

                    {isLoading && (
                      <p className="mt-4 text-sm font-medium text-fuchsia-800">
                        AI Engine is analyzing this complaint. Please wait...
                      </p>
                    )}

                    {aiError && (
                      <div
                        role="alert"
                        className="mt-4 rounded-lg border border-red-200 bg-white p-3 text-sm text-red-700"
                      >
                        {aiError}
                      </div>
                    )}

                    {aiResult && (
                      <div className="mt-4 rounded-lg border border-fuchsia-200 bg-white p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold uppercase tracking-wide text-fuchsia-700">
                            AI Recommendation Generated
                          </span>

                          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
                            Advisory Only
                          </span>
                        </div>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                          <div>
                            <p className="text-xs text-slate-500">
                              Recommended Department
                            </p>

                            <p className="mt-1 font-bold text-slate-900">
                              {
                                aiResult.recommendation
                                  .recommended_department.department_name
                              }
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-500">
                              Department ID
                            </p>

                            <p className="mt-1 break-all text-sm font-medium text-slate-700">
                              {
                                aiResult.recommendation
                                  .recommended_department.department_id
                              }
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-500">
                              AI-Assessed Severity
                            </p>

                            <p className="mt-1 font-bold text-slate-900">
                              {aiResult.recommendation.severity.level}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-500">
                              Severity Score
                            </p>

                            <p className="mt-1 font-bold text-slate-900">
                              {aiResult.recommendation.severity.score}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-500">
                              Priority
                            </p>

                            <p className="mt-1 font-bold text-slate-900">
                              {aiResult.recommendation.severity.priority}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-500">
                              Manual Review
                            </p>

                            <p className="mt-1 font-bold text-slate-900">
                              {aiResult.recommendation.manual_review_required
                                ? "Required"
                                : "Not Required"}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 rounded-lg bg-slate-50 p-3">
                          <p className="text-xs font-bold uppercase text-slate-500">
                            AI Explanation
                          </p>

                          <p className="mt-2 text-sm leading-6 text-slate-700">
                            {aiResult.recommendation.explanation}
                          </p>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2 text-xs">
                          <span className="rounded-full bg-blue-100 px-3 py-1 font-semibold text-blue-800">
                            Category: {aiResult.category_used}
                          </span>

                          <span className="rounded-full bg-green-100 px-3 py-1 font-semibold text-green-800">
                            Assignment Updated:{" "}
                            {aiResult.assignment_updated ? "Yes" : "No"}
                          </span>
                        </div>

                        <p className="mt-3 text-xs text-slate-500">
                          This recommendation does not assign the department
                          automatically. The administrator retains final
                          control over department assignment.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Complaint Details Link */}
                  <Link
                    href={`/admin/complaints/${complaint.id}`}
                    className="mt-5 inline-flex items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    View Full Details →
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ← Previous
              </button>

              {Array.from(
                { length: totalPages },
                (_, index) => index + 1
              ).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => goToPage(page)}
                  aria-current={
                    currentPage === page ? "page" : undefined
                  }
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                    currentPage === page
                      ? "bg-blue-600 text-white"
                      : "border border-slate-300 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}