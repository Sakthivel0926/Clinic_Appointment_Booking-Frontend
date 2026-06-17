import { CalendarPlus, CircleCheckBig, CircleX, Clock3, Bell } from "lucide-react";

const notificationCategories = {
  BOOKING: {
    label: "New Booking",
    className:
      "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  },

  STATUS_UPDATE: {
    label: "Status Update",
    className:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  },

  CANCELLATION: {
    label: "Cancelled",
    className:
      "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  },

  REMINDER: {
    label: "Reminder",
    className:
      "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  },
};

const notificationIcons = {
  BOOKING: CalendarPlus,
  STATUS_UPDATE: CircleCheckBig,
  CANCELLATION: CircleX,
  REMINDER: Clock3,
};

export function getNotificationIcon(
  notificationType
) {
  return (
    notificationIcons[
      notificationType
    ] || Bell
  );
}

export default function NotificationTypeBadge({
  type,
}) {
  const notificationDetails =
    notificationCategories[type] || {
      label: "Notification",
      className:
        "bg-surface-muted text-body",
    };

  const Icon =
    getNotificationIcon(type);

  return (
    <span
      className={`badge flex items-center gap-1 ${notificationDetails.className}`}
    >
      <Icon size={14} />
      {notificationDetails.label}
    </span>
  );
}