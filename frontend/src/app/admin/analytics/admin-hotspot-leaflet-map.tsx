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
import type { AdminHotspotComplaint } from "./admin-hotspot-map";

const CLUSTER_RADIUS_KM = 0.5;

type HotspotSeverity = "Moderate" | "High" | "Critical";

interface Cluster {
  id: string;
  complaints: AdminHotspotComplaint[];
  latitude: number;
  longitude: number;
  count: number;
  severity: HotspotSeverity | null;
  dominantCategory: string;
  categoryCounts: Record<string, number>;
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

  return earthRadius * 2 * Math.atan2(
    Math.sqrt(a),
    Math.sqrt(1 - a)
  );
}

function getSeverity(count: number): HotspotSeverity | null {
  if (count >= 8) return "Critical";
  if (count >= 5) return "High";
  if (count >= 3) return "Moderate";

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

function createClusters(
  complaints: AdminHotspotComplaint[]
): Cluster[] {
  const valid = complaints.filter(
    (item) =>
      typeof item.latitude === "number" &&
      typeof item.longitude === "number" &&
      Number.isFinite(item.latitude) &&
      Number.isFinite(item.longitude) &&
      item.latitude >= -90 &&
      item.latitude <= 90 &&
      item.longitude >= -180 &&
      item.longitude <= 180
  );

  const visited = new Set<string>();
  const clusters: Cluster[] = [];

  for (const complaint of valid) {
    if (visited.has(complaint.id)) continue;

    const group = [complaint];
    visited.add(complaint.id);

    let changed = true;

    while (changed) {
      changed = false;

      for (const candidate of valid) {
        if (visited.has(candidate.id)) continue;

        const belongs = group.some((member) =>
          calculateDistance(
            member.latitude as number,
            member.longitude as number,
            candidate.latitude as number,
            candidate.longitude as number
          ) <= CLUSTER_RADIUS_KM
        );

        if (belongs) {
          group.push(candidate);
          visited.add(candidate.id);
          changed = true;
        }
      }
    }

    const latitude =
      group.reduce(
        (sum, item) => sum + (item.latitude as number),
        0
      ) / group.length;

    const longitude =
      group.reduce(
        (sum, item) => sum + (item.longitude as number),
        0
      ) / group.length;

    const categoryCounts = group.reduce<Record<string, number>>(
      (counts, item) => {
        const category = item.category || "Unknown";
        counts[category] = (counts[category] || 0) + 1;
        return counts;
      },
      {}
    );

    const dominantCategory = Object.entries(categoryCounts)
      .sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Unknown";

    clusters.push({
      id: `admin-cluster-${complaint.id}`,
      complaints: group,
      latitude,
      longitude,
      count: group.length,
      severity: getSeverity(group.length),
      dominantCategory,
      categoryCounts,
    });
  }

  return clusters;
}

function FitBounds({ clusters }: { clusters: Cluster[] }) {
  const map = useMap();

  useEffect(() => {
    if (clusters.length === 1) {
      map.setView(
        [clusters[0].latitude, clusters[0].longitude],
        14
      );
    } else if (clusters.length > 1) {
      map.fitBounds(
        clusters.map(
          (cluster) =>
            [cluster.latitude, cluster.longitude] as [number, number]
        ),
        {
          padding: [40, 40],
          maxZoom: 14,
        }
      );
    }
  }, [clusters, map]);

  return null;
}

function ClusterPopup({ cluster }: { cluster: Cluster }) {
  return (
    <div className="min-w-[220px] space-y-2">
      <h3 className="font-bold text-slate-900">
        Geographic Complaint Cluster
      </h3>

      <p className="text-sm">
        Total complaints: <strong>{cluster.count}</strong>
      </p>

      {cluster.severity && (
        <p className="text-sm">
          Hotspot severity:{" "}
          <strong style={{ color: getSeverityColor(cluster.severity) }}>
            {cluster.severity}
          </strong>
        </p>
      )}

      <p className="text-sm">
        Dominant category: <strong>{cluster.dominantCategory}</strong>
      </p>

      <div className="border-t pt-2">
        <p className="mb-1 text-xs font-semibold text-slate-600">
          Category breakdown
        </p>

        {Object.entries(cluster.categoryCounts).map(([category, count]) => (
          <div
            key={category}
            className="flex justify-between gap-4 text-xs"
          >
            <span>{category}</span>
            <strong>{count}</strong>
          </div>
        ))}
      </div>

      <p className="text-[10px] text-slate-500">
        Complaints grouped using a 500-metre connection radius.
        Hotspot levels are indicative, not official emergency ratings.
      </p>
    </div>
  );
}

export default function AdminHotspotLeafletMap({
  complaints,
}: {
  complaints: AdminHotspotComplaint[];
}) {
  const clusters = useMemo(
    () => createClusters(complaints),
    [complaints]
  );

  const hotspots = clusters.filter((cluster) => cluster.severity);
  const highPriority = hotspots.filter(
    (cluster) =>
      cluster.severity === "High" ||
      cluster.severity === "Critical"
  );

  const initialPosition: [number, number] =
    clusters.length > 0
      ? [clusters[0].latitude, clusters[0].longitude]
      : [20.5937, 78.9629];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Geolocated Complaints
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {clusters.reduce((sum, cluster) => sum + cluster.count, 0)}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Detected Hotspots
          </p>
          <p className="mt-2 text-3xl font-bold text-orange-600">
            {hotspots.length}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            High-Priority Areas
          </p>
          <p className="mt-2 text-3xl font-bold text-red-600">
            {highPriority.length}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <MapContainer
          center={initialPosition}
          zoom={5}
          scrollWheelZoom
          className="h-[450px] w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <FitBounds clusters={clusters} />

          {clusters.map((cluster) => {
            const color = getSeverityColor(cluster.severity);

            return (
              <CircleMarker
                key={cluster.id}
                center={[cluster.latitude, cluster.longitude]}
                radius={
                  cluster.severity
                    ? Math.min(15 + cluster.count * 1.5, 28)
                    : 9
                }
                pathOptions={{
                  color,
                  fillColor: color,
                  fillOpacity: 0.75,
                  weight: 2,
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

      <div className="flex flex-wrap gap-5 rounded-xl border bg-white p-4">
        {[
          { label: "Complaint Cluster", color: "#0891b2" },
          { label: "Moderate Hotspot", color: "#f97316" },
          { label: "High Hotspot", color: "#ea580c" },
          { label: "Critical Hotspot", color: "#dc2626" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-xs font-medium text-slate-700">
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {clusters.length === 0 && (
        <p className="rounded-xl border bg-white p-5 text-center text-sm text-slate-500">
          No complaints with valid geographic coordinates are available.
        </p>
      )}
    </div>
  );
}