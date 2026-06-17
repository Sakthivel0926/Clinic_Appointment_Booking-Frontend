"use client";

import { useEffect, useRef } from "react";
import { getNotificationIcon } from "@/components/NotificationTypeBadge";

export default function NotificationToast({
  notification,
  onClose,
}) {
  const autoCloseTimer = useRef(null);

  useEffect(() => {
    autoCloseTimer.current = setTimeout(
      onClose,
      6000
    );

    return () => {
      clearTimeout(
        autoCloseTimer.current
      );
    };
  }, [onClose]);

  if (!notification) {
    return null;
  }

  const NotificationIcon =
    getNotificationIcon(
      notification.notification_type
    );

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm animate-[slideUp_0.3s_ease-out]">
      <div className="toast-panel border-teal-200 dark:border-teal-800">
        <div className="flex items-start gap-3">
          <span className="mt-1">
            <NotificationIcon size={24} />
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-heading">
              {notification.title}
            </p>

            <p className="mt-1 text-xs text-body line-clamp-2">
              {notification.message}
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-faint hover:text-body"
            aria-label="Close Notification"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}