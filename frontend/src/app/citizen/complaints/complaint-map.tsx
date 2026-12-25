"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { createClient } from "../../../lib/supabase/client";

export interface MapComplaint {
  id: string;
  title: string;
  category: string;
  address: string | null;
  status: string;
  latitude: number | null;
  longitude: number | null;
  isNearby?: boolean;
  distanceKm?: number;
}

interface NearbyComplaint {
  complaint_id: string;
  category: string;
  status: string;
  approximate_latitude: number;
  approximate_longitude: number;
  distance_km: number;
}

const LeafletMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[450px] items-center justify-center rounded-xl bg-slate-100">
      <p className="text-sm text-slate-500">
        Loading complaint map...
      </p>
    </div>
  ),
});

export default function ComplaintMap({
  complaints,
}: {
  complaints: MapComplaint[];
}) {
  const supabase = createClient();

  const [nearbyComplaints, setNearbyComplaints] = useState<MapComplaint[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [nearbyLoaded, setNearbyLoaded] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  const locatedComplaints = complaints.filter(
    (complaint) =>
      typeof complaint.latitude === "number" &&
      typeof complaint.longitude === "number" &&
      Number.isFinite(complaint.latitude) &&
      Number.isFinite(complaint.longitude)
  );

  const allMapComplaints = [
    ...locatedComplaints,
    ...nearbyComplaints,
  ];

  const categories = useMemo(
    () =>
      Array.from(
        new Set(allMapComplaints.map((complaint) => complaint.category))
      ).sort(),
    [allMapComplaints]
  );

  const filteredComplaints = allMapComplaints.filter((complaint) => {
    const categoryMatches =
      selectedCategory === "all" ||
      complaint.category === selectedCategory;

    const statusMatches =
      selectedStatus === "all" ||
      complaint.status === selectedStatus;

    return categoryMatches && statusMatches;
  });

  async function findNearbyComplaints() {
    setLoading(true);
    setMessage("");
    setNearbyLoaded(false);
    setNearbyComplaints([]);

    if (!navigator.geolocation) {
      setMessage("Your browser does not support location services.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          const { data, error } = await supabase.rpc(
            "get_nearby_complaints",
            {
              p_latitude: latitude,
              p_longitude: longitude,
            }
          );

          if (error) {
            console.error("Nearby complaints error:", error);
            setMessage(
              "Unable to find nearby complaints. Please try again."
            );
            return;
          }

          const results = (data ?? []) as NearbyComplaint[];

          const mappedResults: MapComplaint[] = results.map((item) => ({
            id: item.complaint_id,
            title: `Nearby ${item.category} Complaint`,
            category: item.category,
            address: null,
            status: item.status,
            latitude: Number(item.approximate_latitude),
            longitude: Number(item.approximate_longitude),
            isNearby: true,
            distanceKm: Number(item.distance_km),
          }));

          setNearbyComplaints(mappedResults);
          setNearbyLoaded(true);

          if (mappedResults.length === 0) {
            setMessage(
              "No other citizens' complaints were found within 2 km."
            );
          } else {
            setMessage(
              `Found ${mappedResults.length} nearby complaint(s) within 2 km.`
            );
          }
        } catch (error) {
          console.error("Nearby search failed:", error);
          setMessage("Something went wrong while searching nearby.");
        } finally {
          setLoading(false);
        }
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setMessage(
              "Location permission denied. Please allow location access."
            );
            break;
          case error.POSITION_UNAVAILABLE:
            setMessage("Your current location is unavailable.");
            break;
          case error.TIMEOUT:
            setMessage("Location request timed out. Please try again.");
            break;
          default:
            setMessage("Unable to access your current location.");
        }

        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  }

  return (
    <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Complaint Location Map
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Explore your complaints and discover nearby civic issues.
          </p>
        </div>

        <button
          type="button"
          onClick={findNearbyComplaints}
          disabled={loading}
          className="rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? "Finding Nearby Complaints..."
            : "Find Nearby Complaints"}
        </button>
      </div>

      {message && (
        <div
          className={`mb-4 rounded-lg p-3 text-sm ${
            message.startsWith("Found")
              ? "bg-green-50 text-green-800"
              : message.startsWith("No other")
                ? "bg-blue-50 text-blue-800"
                : "bg-amber-50 text-amber-800"
          }`}
        >
          {message}
        </div>
      )}

      {/* MAP FILTERS */}
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="map-category"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Filter by Category
          </label>

          <select
            id="map-category"
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
          >
            <option value="all">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="map-status"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Filter by Status
          </label>

          <select
            id="map-status"
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* RESULT COUNT */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-slate-700">
          Showing {filteredComplaints.length} of {allMapComplaints.length} complaints
        </p>

        <button
          type="button"
          onClick={() => {
            setSelectedCategory("all");
            setSelectedStatus("all");
          }}
          className="text-sm font-semibold text-teal-700 hover:underline"
        >
          Clear Filters
        </button>
      </div>

      {filteredComplaints.length > 0 ? (
        <LeafletMap complaints={filteredComplaints} />
      ) : (
        <div className="flex h-48 items-center justify-center rounded-xl bg-slate-50 text-center">
          <div>
            <p className="font-semibold text-slate-700">
              No matching complaint locations
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Try changing or clearing your filters.
            </p>
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-4 text-sm">
        <span className="text-slate-600">
          Your complaints: {locatedComplaints.length}
        </span>

        <span className="font-semibold text-teal-700">
          Nearby complaints: {nearbyComplaints.length}
        </span>
      </div>

      {nearbyLoaded && nearbyComplaints.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-3 text-lg font-bold text-slate-900">
            Nearby Complaints
          </h3>

          <div className="space-y-3">
            {nearbyComplaints.map((complaint) => (
              <div
                key={complaint.id}
                className="rounded-xl border border-teal-100 bg-teal-50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">
                    {complaint.category}
                  </span>

                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-teal-700">
                    {complaint.distanceKm} km away
                  </span>
                </div>

                <p className="mt-2 text-sm text-slate-600">
                  Status: {complaint.status.replace("_", " ")}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Approximate location shown for privacy.
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}