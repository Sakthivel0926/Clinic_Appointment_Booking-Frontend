"use client";

import { useState, useEffect, useCallback } from "react";
import { notificationsApi } from "@/lib/api";

export function useNotifications(refreshTime = 30000) {
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotifications = useCallback(async (background = false) => {
    if (!background) {
      setLoading(true);
    }

    try {
      const notificationList = await notificationsApi.list();

      const sortedNotifications = notificationList.sort(
        (first, second) =>
          new Date(second.created_at) - new Date(first.created_at),
      );

      setNotifications(sortedNotifications);

      const unreadCount = sortedNotifications.filter(
        (notification) => !notification.is_read,
      ).length;

      setUnreadNotifications(unreadCount);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load notifications");
    } finally {
      if (!background) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchNotifications();

    const timer = setInterval(() => {
      fetchNotifications(true);
    }, refreshTime);

    return () => clearInterval(timer);
  }, [fetchNotifications, refreshTime]);

  const markNotificationAsRead = useCallback(
    async (notification) => {
      await notificationsApi.update(notification.id, {
        ...notification,
        is_read: true,
      });

      await fetchNotifications(true);
    },
    [fetchNotifications],
  );

  const markEveryNotificationAsRead = useCallback(async () => {
    await notificationsApi.markAllRead();
    await fetchNotifications(true);
  }, [fetchNotifications]);

  const removeNotification = useCallback(
    async (notificationId) => {
      await notificationsApi.delete(notificationId);
      await fetchNotifications(true);
    },
    [fetchNotifications],
  );

  return {
    notifications,
    unreadNotifications,
    loading,
    error,
    setError,
    fetchNotifications,
    loadNotifications: fetchNotifications,
    markNotificationAsRead,
    markEveryNotificationAsRead,
    removeNotification,
  };
}
