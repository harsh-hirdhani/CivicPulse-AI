"use client";

type Complaint = {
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
  complaints: Complaint[];
};

function escapeCSV(value: string | null | undefined): string {
  let safeValue = value ?? "";

  if (/^[\s]*[=+\-@]/.test(safeValue)) {
    safeValue = `'${safeValue}`;
  }

  return `"${safeValue.replace(/"/g, '""')}"`;
}

export default function ExportComplaintsButton({
  complaints,
}: Props) {
  function exportCSV() {
    const headers = [
      "Complaint ID",
      "Title",
      "Description",
      "Category",
      "Severity",
      "Status",
      "Address",
      "Created At",
    ];

    const rows = complaints.map((complaint) => [
      complaint.id,
      complaint.title,
      complaint.description,
      complaint.category,
      complaint.severity,
      complaint.status,
      complaint.address,
      new Date(complaint.created_at).toLocaleString(),
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF", csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `civicpulse-complaints-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }

  return (
    <button
      type="button"
      onClick={exportCSV}
      disabled={complaints.length === 0}
      className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      ↓ Export CSV
    </button>
  );
}