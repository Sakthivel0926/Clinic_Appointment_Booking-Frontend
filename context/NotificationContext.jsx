"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import NotificationToast from "@/components/NotificationToast";
import { useNotifications } from "@/hooks/useNotifications";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const notificationData = useNotifications();

  const previousUnreadCount = useRef(0);

  const [activeNotification, setActiveNotification] =
    useState(null);

  useEffect(() => {
    const hasNewNotification =
      notificationData.unreadCount >
      previousUnreadCount.current;

    if (
      hasNewNotification &&
      notificationData.notifications.length > 0
    ) {
      const latestUnreadNotification =
        notificationData.notifications.find(
          (notification) => !notification.is_read
        );

      if (latestUnreadNotification) {
        setActiveNotification(
          latestUnreadNotification
        );
      }
    }

    previousUnreadCount.current =
      notificationData.unreadCount;
  }, [
    notificationData.unreadCount,
    notificationData.notifications,
  ]);

  return <NotificationContext.Provider value={notificationData}>{children}<NotificationToast notification={activeNotification} onClose={() => setActiveNotification(null)} /></NotificationContext.Provider>;
}

export function useNotificationContext() {
  const notificationContext =
    useContext(NotificationContext);

  if (!notificationContext) {
    throw new Error(
      "useNotificationContext must be used within NotificationProvider"
    );
  }

  return notificationContext;
}