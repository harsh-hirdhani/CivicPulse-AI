"use client";

import dynamic from "next/dynamic";

export interface AdminHotspotComplaint {
  id: string;
  title: string;
  category: string;
  status: string;
  latitude: number | null;
  longitude: number | null;
}

const AdminHotspotLeafletMap = dynamic(
  () => import("./admin-hotspot-leaflet-map"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[450px] items-center justify-center rounded-xl border bg-white">
        <p className="text-sm text-slate-500">
          Loading geographic hotspot map...
        </p>
      </div>
    ),
  }
);

export default function AdminHotspotMap({
  complaints,
}: {
  complaints: AdminHotspotComplaint[];
}) {
  return (
    <section className="mt-10">
      <div className="mb-5">
        <p className="text-sm font-semibold uppercase tracking-widest text-blue-700">
          Geographic Intelligence
        </p>

        <h2 className="mt-2 text-2xl font-bold text-slate-900">
          Complaint Hotspot Overview
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Geographic distribution of reported civic issues and
          high-density complaint areas.
        </p>
      </div>

      <AdminHotspotLeafletMap complaints={complaints} />
    </section>
  );
}