"use client";

import { Bell } from "lucide-react";
import NotificationsList from "@/components/NotificationsList";
import { useNotificationContext } from "@/context/NotificationContext";

export default function DoctorNotificationsPage() {
  const {
    notifications,
    loading,
    errorMessage,
    setError,
    markAllAsRead,
    deleteNotification,
  } = useNotificationContext();

  return (
    <div>
      <div className="mb-8 flex items-center gap-3">
        <Bell size={28} className="text-teal-600" />
        <h1 className="text-2xl font-bold text-heading">Notifications</h1>
      </div>

      <NotificationsList
        notifications={notifications}
        loading={loading}
        error={errorMessage}
        onDismissError={() => setError("")}
        onMarkAllAsRead={markAllAsRead}
        onDelete={deleteNotification}
        autoMarkReadOnOpen
      />
    </div>
  );
}
