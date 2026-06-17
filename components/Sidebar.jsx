"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {LayoutDashboard, CalendarPlus, CalendarDays, Bell, User, LogOut,} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useNotificationContext } from "@/context/NotificationContext";
import ThemeToggle from "@/components/ThemeToggle";

const patientNavigationLinks = [
  {
    href: "/patient/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/patient/book",
    label: "Book Appointment",
    icon: CalendarPlus,
  },
  {
    href: "/patient/appointments",
    label: "My Appointments",
    icon: CalendarDays,
  },
  {
    href: "/patient/notifications",
    label: "Notifications",
    icon: Bell,
    showBadge: true,
  },
  {
    href: "/patient/profile",
    label: "Profile",
    icon: User,
  },
];

const doctorNavigationLinks = [
  {
    href: "/doctor/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/doctor/appointments",
    label: "Appointments",
    icon: CalendarDays,
  },
  {
    href: "/doctor/availability",
    label: "Schedule",
    icon: CalendarPlus,
  },
  {
    href: "/doctor/notifications",
    label: "Notifications",
    icon: Bell,
    showBadge: true,
  },
  {
    href: "/doctor/profile",
    label: "Profile",
    icon: User,
  },
];

export default function Sidebar({
  role,
}) {
  const currentPath = usePathname();

  const { logout } = useAuth();

  const { unreadCount } =
    useNotificationContext();

  const navigationLinks =
    role === "DOCTOR"
      ? doctorNavigationLinks
      : patientNavigationLinks;

  return (
    <aside className="sidebar flex w-64 shrink-0 flex-col">
      <div className="border-b border-app p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-faint">
          {role === "DOCTOR"
            ? "Doctor Portal"
            : "Patient Portal"}
        </p>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {navigationLinks.map(
          (navigationLink) => {
            const isActive =
              currentPath ===
              navigationLink.href;

            const Icon =
              navigationLink.icon;

            return (
              <Link
                key={navigationLink.href}
                href={navigationLink.href}
                className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "sidebar-link-active"
                    : "sidebar-link"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon size={18} />

                  {navigationLink.label}
                </span>

                {navigationLink.showBadge &&
                  unreadCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-xs font-bold text-white">
                      {unreadCount > 9
                        ? "9+"
                        : unreadCount}
                    </span>
                  )}
              </Link>
            );
          }
        )}
      </nav>

      <div className="space-y-2 border-t border-app p-4">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-medium text-muted">
            Theme
          </span>

          <ThemeToggle />
        </div>

        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
        >
          <LogOut size={18} />

          Logout
        </button>
      </div>
    </aside>
  );
}