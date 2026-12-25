"use client";

import "leaflet/dist/leaflet.css";

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";

import { useEffect, useMemo } from "react";
import type { MapComplaint } from "./complaint-map";

const CLUSTER_RADIUS_KM = 0.5;
const HOTSPOT_MIN_COMPLAINTS = 3;

const STATUS_LEGEND = [
  { label: "Pending", color: "#eab308" },
  { label: "Verified", color: "#2563eb" },
  { label: "In Progress", color: "#9333ea" },
  { label: "Resolved", color: "#16a34a" },
  { label: "Rejected", color: "#dc2626" },
  { label: "Nearby Complaint", color: "#f97316" },
  { label: "Complaint Cluster", color: "#0891b2" },
  { label: "Moderate Hotspot", color: "#f97316" },
  { label: "High Hotspot", color: "#ea580c" },
  { label: "Critical Hotspot", color: "#dc2626" },
];

type HotspotSeverity = "Moderate" | "High" | "Critical";

interface ComplaintCluster {
  id: string;
  complaints: MapComplaint[];
  latitude: number;
  longitude: number;
  count: number;
  isHotspot: boolean;
  severity: HotspotSeverity | null;
  dominantCategory: string;
  categoryCounts: Record<string, number>;
}

function getStatusColor(status: string) {
  switch (status) {
    case "pending":
      return "#eab308";
    case "verified":
      return "#2563eb";
    case "in_progress":
      return "#9333ea";
    case "resolved":
      return "#16a34a";
    case "rejected":
      return "#dc2626";
    default:
      return "#64748b";
  }
}

function getMarkerColor(complaint: MapComplaint) {
  return complaint.isNearby
    ? "#f97316"
    : getStatusColor(complaint.status);
}

function formatStatus(status: string) {
  return status.replace("_", " ").replace(/\b\w/g, (char) =>
    char.toUpperCase()
  );
}

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
) {
  const earthRadius = 6371;

  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  return (
    earthRadius *
    2 *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}

function getHotspotSeverity(count: number): HotspotSeverity | null {
  if (count >= 8) {
    return "Critical";
  }

  if (count >= 5) {
    return "High";
  }

  if (count >= HOTSPOT_MIN_COMPLAINTS) {
    return "Moderate";
  }

  return null;
}

function getSeverityColor(severity: HotspotSeverity | null) {
  switch (severity) {
    case "Critical":
      return "#dc2626";
    case "High":
      return "#ea580c";
    case "Moderate":
      return "#f97316";
    default:
      return "#0891b2";
  }
}

function getPriority(severity: HotspotSeverity | null) {
  switch (severity) {
    case "Critical":
      return "Urgent";
    case "High":
      return "High";
    case "Moderate":
      return "Normal";
    default:
      return "Not Applicable";
  }
}

function createClusters(
  complaints: MapComplaint[]
): ComplaintCluster[] {
  const validComplaints = complaints.filter(
    (complaint) =>
      typeof complaint.latitude === "number" &&
      typeof complaint.longitude === "number" &&
      Number.isFinite(complaint.latitude) &&
      Number.isFinite(complaint.longitude) &&
      complaint.latitude >= -90 &&
      complaint.latitude <= 90 &&
      complaint.longitude >= -180 &&
      complaint.longitude <= 180
  );

  const visited = new Set<string>();
  const clusters: ComplaintCluster[] = [];

  for (const complaint of validComplaints) {
    if (visited.has(complaint.id)) {
      continue;
    }

    const group: MapComplaint[] = [complaint];
    visited.add(complaint.id);

    let changed = true;

    while (changed) {
      changed = false;

      for (const candidate of validComplaints) {
        if (visited.has(candidate.id)) {
          continue;
        }

        const belongsToGroup = group.some((member) => {
          return (
            calculateDistance(
              member.latitude as number,
              member.longitude as number,
              candidate.latitude as number,
              candidate.longitude as number
            ) <= CLUSTER_RADIUS_KM
          );
        });

        if (belongsToGroup) {
          group.push(candidate);
          visited.add(candidate.id);
          changed = true;
        }
      }
    }

    const latitude =
      group.reduce(
        (total, item) => total + (item.latitude as number),
        0
      ) / group.length;

    const longitude =
      group.reduce(
        (total, item) => total + (item.longitude as number),
        0
      ) / group.length;

    const categoryCounts = group.reduce<Record<string, number>>(
      (counts, item) => {
        counts[item.category] =
          (counts[item.category] || 0) + 1;

        return counts;
      },
      {}
    );

    const dominantCategory = Object.entries(categoryCounts)
      .sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Unknown";

    const severity = getHotspotSeverity(group.length);

    clusters.push({
      id: `cluster-${complaint.id}`,
      complaints: group,
      latitude,
      longitude,
      count: group.length,
      isHotspot: severity !== null,
      severity,
      dominantCategory,
      categoryCounts,
    });
  }

  return clusters;
}

function FitMapBounds({
  complaints,
}: {
  complaints: MapComplaint[];
}) {
  const map = useMap();

  useEffect(() => {
    if (complaints.length === 1) {
      map.setView(
        [
          complaints[0].latitude as number,
          complaints[0].longitude as number,
        ],
        14
      );
    } else if (complaints.length > 1) {
      const bounds = complaints.map(
        (complaint) =>
          [
            complaint.latitude as number,
            complaint.longitude as number,
          ] as [number, number]
      );

      map.fitBounds(bounds, {
        padding: [40, 40],
        maxZoom: 14,
      });
    }
  }, [complaints, map]);

  return null;
}

function MapLegend() {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      {STATUS_LEGEND.map((item) => (
        <div key={item.label} className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full border border-black/10"
            style={{ backgroundColor: item.color }}
          />

          <span className="text-xs font-medium text-slate-700">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}

function ClusterPopup({
  cluster,
}: {
  cluster: ComplaintCluster;
}) {
  const severityColor = getSeverityColor(cluster.severity);

  return (
    <div className="min-w-[220px]">
      <span
        className="inline-block rounded-full px-3 py-1 text-xs font-bold text-white"
        style={{ backgroundColor: severityColor }}
      >
        {cluster.isHotspot
          ? `${cluster.severity} Hotspot`
          : "Complaint Cluster"}
      </span>

      <h3 className="mt-3 text-base font-bold text-slate-900">
        {cluster.count} Complaints Grouped
      </h3>

      {cluster.isHotspot && (
        <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="text-xs text-slate-500">
            Hotspot Severity
          </p>

          <p
            className="mt-1 text-lg font-bold"
            style={{ color: severityColor }}
          >
            {cluster.severity}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Recommended Priority
          </p>

          <p className="font-bold text-slate-900">
            {getPriority(cluster.severity)}
          </p>
        </div>
      )}

      <div className="mt-3 rounded-lg bg-blue-50 p-3">
        <p className="text-xs font-semibold text-blue-700">
          Dominant Complaint Category
        </p>

        <p className="mt-1 font-bold text-blue-900">
          {cluster.dominantCategory}
        </p>
      </div>

      <p className="mt-3 text-xs font-semibold text-slate-600">
        Category Breakdown
      </p>

      <div className="mt-2 space-y-2">
        {Object.entries(cluster.categoryCounts)
          .sort((a, b) => b[1] - a[1])
          .map(([category, count]) => (
            <div
              key={category}
              className="flex justify-between gap-3 text-sm"
            >
              <span>{category}</span>
              <span className="font-semibold">{count}</span>
            </div>
          ))}
      </div>

      <p className="mt-3 text-xs text-slate-500">
        Complaints grouped using a 500-metre connection radius.
      </p>

      {cluster.isHotspot && (
        <p className="mt-2 text-xs font-medium text-red-700">
          This area may require administrative attention.
        </p>
      )}
    </div>
  );
}

export default function LeafletMap({
  complaints,
}: {
  complaints: MapComplaint[];
}) {
  const validComplaints = useMemo(
    () =>
      complaints.filter(
        (complaint) =>
          typeof complaint.latitude === "number" &&
          typeof complaint.longitude === "number" &&
          Number.isFinite(complaint.latitude) &&
          Number.isFinite(complaint.longitude) &&
          complaint.latitude >= -90 &&
          complaint.latitude <= 90 &&
          complaint.longitude >= -180 &&
          complaint.longitude <= 180
      ),
    [complaints]
  );

  const clusters = useMemo(
    () => createClusters(validComplaints),
    [validComplaints]
  );

  const firstComplaint = validComplaints[0];

  if (!firstComplaint) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl bg-slate-50">
        <p className="text-sm text-slate-500">
          No valid complaint locations available.
        </p>
      </div>
    );
  }

  const center: [number, number] = [
    firstComplaint.latitude as number,
    firstComplaint.longitude as number,
  ];

  const individualComplaints = clusters
    .filter((cluster) => cluster.count === 1)
    .map((cluster) => cluster.complaints[0]);

  const groupedClusters = clusters.filter(
    (cluster) => cluster.count > 1
  );

  const hotspotClusters = clusters.filter(
    (cluster) => cluster.isHotspot
  );

  const highPriorityHotspots = hotspotClusters.filter(
    (cluster) =>
      cluster.severity === "High" ||
      cluster.severity === "Critical"
  );

  return (
    <div className="space-y-3">
      <div className="h-[450px] w-full overflow-hidden rounded-xl border border-slate-200">
        <MapContainer
          center={center}
          zoom={13}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <FitMapBounds complaints={validComplaints} />

          {/* Individual Complaint Markers */}

          {individualComplaints.map((complaint) => {
            const markerColor = getMarkerColor(complaint);

            return (
              <CircleMarker
                key={`${complaint.isNearby ? "nearby" : "own"}-${complaint.id}`}
                center={[
                  complaint.latitude as number,
                  complaint.longitude as number,
                ]}
                radius={complaint.isNearby ? 11 : 9}
                pathOptions={{
                  color: markerColor,
                  fillColor: markerColor,
                  fillOpacity: 0.85,
                  weight: 2,
                }}
              >
                <Popup>
                  <div className="min-w-[180px]">
                    {complaint.isNearby && (
                      <span className="inline-block rounded-full bg-orange-100 px-2 py-1 text-xs font-semibold text-orange-700">
                        Nearby Complaint
                      </span>
                    )}

                    <h3 className="mt-2 font-bold">
                      {complaint.title}
                    </h3>

                    <p className="mt-1 text-sm">
                      {complaint.category}
                    </p>

                    <p className="mt-1 text-sm">
                      Status: {formatStatus(complaint.status)}
                    </p>

                    {complaint.isNearby &&
                      complaint.distanceKm !== undefined && (
                        <p className="mt-1 text-sm font-semibold text-orange-700">
                          Approximately {complaint.distanceKm} km away
                        </p>
                      )}

                    {complaint.isNearby && (
                      <p className="mt-2 text-xs text-gray-500">
                        Location is approximate for privacy.
                      </p>
                    )}

                    {!complaint.isNearby && complaint.address && (
                      <p className="mt-1 text-xs text-gray-600">
                        {complaint.address}
                      </p>
                    )}

                    {!complaint.isNearby && (
                      <a
                        href={`/citizen/complaints/${complaint.id}`}
                        className="mt-3 inline-block text-sm font-semibold text-blue-700"
                      >
                        View Complaint Details
                      </a>
                    )}
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}

          {/* Complaint Clusters and Hotspots */}

          {groupedClusters.map((cluster) => {
            const color = getSeverityColor(cluster.severity);

            return (
              <CircleMarker
                key={cluster.id}
                center={[
                  cluster.latitude,
                  cluster.longitude,
                ]}
                radius={Math.min(12 + cluster.count * 2, 28)}
                pathOptions={{
                  color,
                  fillColor: color,
                  fillOpacity: 0.8,
                  weight: 3,
                }}
              >
                <Popup>
                  <ClusterPopup cluster={cluster} />
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>

      <MapLegend />

      {/* Hotspot Analytics */}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-slate-50 p-3">
          <p className="text-xs text-slate-500">
            Total Complaints
          </p>

          <p className="mt-1 text-xl font-bold text-slate-900">
            {validComplaints.length}
          </p>
        </div>

        <div className="rounded-xl bg-cyan-50 p-3">
          <p className="text-xs text-cyan-700">
            Complaint Clusters
          </p>

          <p className="mt-1 text-xl font-bold text-cyan-800">
            {groupedClusters.length}
          </p>
        </div>

        <div className="rounded-xl bg-red-50 p-3">
          <p className="text-xs text-red-700">
            Detected Hotspots
          </p>

          <p className="mt-1 text-xl font-bold text-red-800">
            {hotspotClusters.length}
          </p>
        </div>
      </div>

      {/* High Priority Areas */}

      <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
        <h3 className="font-bold text-orange-900">
          High-Priority Areas
        </h3>

        <p className="mt-1 text-sm text-orange-800">
          Areas with High or Critical hotspot severity.
        </p>

        <p className="mt-3 text-2xl font-bold text-orange-900">
          {highPriorityHotspots.length}
        </p>

        <p className="text-xs text-orange-700">
          High-priority hotspots detected
        </p>
      </div>
    </div>
  );
}