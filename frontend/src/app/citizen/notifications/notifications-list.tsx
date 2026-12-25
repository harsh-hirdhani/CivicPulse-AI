"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/client";

type Notification = {
  id: string;
  issue_id: string | null;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
};

export default function NotificationsList({
  initialNotifications,
}: {
  initialNotifications: Notification[];
}) {
  const [notifications, setNotifications] =
    useState(initialNotifications);

  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function markAsRead(id: string) {
    setLoadingId(id);

    const supabase = createClient();

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", id);

    if (error) {
      alert("Unable to mark notification as read.");
      setLoadingId(null);
      return;
    }

    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? { ...notification, is_read: true }
          : notification
      )
    );

    setLoadingId(null);
  }

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
  ).length;

  return (
    <>
      <div className="mt-8 flex items-center justify-between">
        <p className="text-sm text-slate-600">
          {notifications.length} total notifications
        </p>

        <p className="rounded-lg bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
          {unreadCount} unread
        </p>
      </div>

      <div className="mt-6 space-y-4">
        {notifications.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <div className="text-5xl">🔔</div>

            <h2 className="mt-4 text-xl font-bold text-slate-800">
              No Notifications Yet
            </h2>

            <p className="mt-2 text-slate-500">
              We'll notify you when something important happens.
            </p>
          </div>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification.id}
              className={`rounded-2xl border p-6 shadow-sm ${
                notification.is_read
                  ? "border-slate-200 bg-white"
                  : "border-blue-300 bg-blue-50/50"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold text-slate-900">
                      {notification.title}
                    </h2>

                    {!notification.is_read && (
                      <span className="rounded-full bg-blue-600 px-2 py-1 text-xs font-semibold text-white">
                        New
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {notification.message}
                  </p>

                  <p className="mt-3 text-xs text-slate-400">
                    {new Date(notification.created_at).toLocaleString(
                      "en-IN",
                      {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "Asia/Kolkata",
                      }
                    )}
                  </p>

                  {notification.issue_id && (
                    <Link
                      href={`/citizen/complaints/${notification.issue_id}`}
                      className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:underline"
                    >
                      View Complaint →
                    </Link>
                  )}
                </div>

                <div className="text-2xl">
                  {notification.type === "complaint_resolved"
                    ? "✅"
                    : notification.type === "complaint_submitted"
                      ? "📩"
                      : "🔔"}
                </div>
              </div>

              {!notification.is_read && (
                <button
                  onClick={() => markAsRead(notification.id)}
                  disabled={loadingId === notification.id}
                  className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {loadingId === notification.id
                    ? "Updating..."
                    : "Mark as Read"}
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </>
  );
}