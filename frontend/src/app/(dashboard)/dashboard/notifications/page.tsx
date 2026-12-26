"use client";

import { useMemo, useState } from "react";
import {
  mockNotifications,
  type AppNotification,
} from "@/features/notifications/services/notifications-mock-data";

type NotificationFilter = "all" | "unread" | "read";

const typeStyles: Record<AppNotification["type"], string> = {
  interview: "bg-blue-50 text-blue-700",
  resume: "bg-violet-50 text-violet-700",
  achievement: "bg-emerald-50 text-emerald-700",
  system: "bg-muted text-muted-foreground",
};

const typeLabels: Record<AppNotification["type"], string> = {
  interview: "Interview",
  resume: "Resume",
  achievement: "Achievement",
  system: "System",
};

export default function NotificationsPage() {
  const [notifications, setNotifications] =
    useState<AppNotification[]>(mockNotifications);

  const [filter, setFilter] =
    useState<NotificationFilter>("all");

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead,
  ).length;

  const filteredNotifications = useMemo(() => {
    if (filter === "unread") {
      return notifications.filter(
        (notification) => !notification.isRead,
      );
    }

    if (filter === "read") {
      return notifications.filter(
        (notification) => notification.isRead,
      );
    }

    return notifications;
  }, [notifications, filter]);

  function markAsRead(id: string) {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id
          ? { ...notification, isRead: true }
          : notification,
      ),
    );
  }

  function markAllAsRead() {
    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        isRead: true,
      })),
    );
  }

  function clearNotifications() {
    setNotifications([]);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">
            Activity Center
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Notifications
          </h1>

          <p className="mt-2 text-muted-foreground">
            Stay updated on your interview preparation activity.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            Mark all as read
          </button>

          <button
            type="button"
            onClick={clearNotifications}
            disabled={notifications.length === 0}
            className="rounded-lg border px-4 py-2 text-sm font-medium text-destructive transition hover:bg-destructive/5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear all
          </button>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-5">
        <p className="text-sm text-muted-foreground">
          Unread notifications
        </p>

        <p className="mt-2 text-3xl font-bold">
          {unreadCount}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "unread", "read"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${
              filter === value
                ? "bg-primary text-primary-foreground"
                : "border hover:bg-muted"
            }`}
          >
            {value}
          </button>
        ))}
      </div>

      <section className="space-y-4">
        {filteredNotifications.length === 0 ? (
          <div className="rounded-xl border border-dashed p-10 text-center">
            <h2 className="font-semibold">
              No notifications found
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              You&apos;re all caught up for this filter.
            </p>
          </div>
        ) : (
          filteredNotifications.map((notification) => (
            <article
              key={notification.id}
              className={`rounded-xl border bg-card p-5 transition ${
                notification.isRead
                  ? ""
                  : "border-primary/30 bg-primary/[0.02]"
              }`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        typeStyles[notification.type]
                      }`}
                    >
                      {typeLabels[notification.type]}
                    </span>

                    {!notification.isRead && (
                      <span className="text-xs font-medium text-primary">
                        Unread
                      </span>
                    )}
                  </div>

                  <h2 className="font-semibold">
                    {notification.title}
                  </h2>

                  <p className="text-sm leading-6 text-muted-foreground">
                    {notification.message}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {notification.createdAt}
                  </p>
                </div>

                {!notification.isRead && (
                  <button
                    type="button"
                    onClick={() => markAsRead(notification.id)}
                    className="shrink-0 rounded-lg border px-3 py-2 text-sm font-medium transition hover:bg-muted"
                  >
                    Mark as read
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </section>

      <p className="text-xs text-muted-foreground">
        These notifications use sample data. Persistence and real-time
        notifications will be connected during backend integration.
      </p>
    </div>
  );
}