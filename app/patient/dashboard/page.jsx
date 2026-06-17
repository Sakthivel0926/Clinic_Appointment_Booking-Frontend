"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, CalendarRange, Bell, ArrowRight } from "lucide-react";
import LoadingSpinner from "@/components/LoadingSpinner";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useNotificationContext } from "@/context/NotificationContext";
import { appointmentsApi, formatDate, formatTime } from "@/lib/api";

export default function PatientDashboard() {
  const { profile } = useAuth();
  const { unreadCount } = useNotificationContext();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile?.id) {
      fetchAppointments();
    }
  }, [profile]);

  const fetchAppointments = async () => {
    try {
      const data = await appointmentsApi.list();

      const patientAppointments = data
        .filter((appointment) => appointment.patient === profile.id)
        .slice(0, 5);

      setAppointments(patientAppointments);
    } catch (error) {
      console.error("Failed to load appointments:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  const upcomingAppointments = appointments.filter(
    (appointment) =>
      appointment.status === "PENDING" ||
      appointment.status === "CONFIRMED"
  );

  return (
    <div>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-heading">
          Patient Dashboard
        </h1>

        <p className="text-muted">
          Welcome back!
        </p>
      </div>


      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Upcoming Appointments"
          value={upcomingAppointments.length}
          icon={<CalendarDays size={22} />}
          color="teal"
        />

        <StatCard
          title="Total Appointments"
          value={appointments.length}
          icon={<CalendarRange size={22} />}
          color="blue"
        />

        <StatCard
          title="Unread Notifications"
          value={unreadCount}
          icon={<Bell size={22} />}
          color="amber"
        />
      </div>


      <div className="mt-8 grid gap-6 lg:grid-cols-2">

        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-heading">
              Recent Appointments
            </h2>

            <Link
              href="/patient/appointments"
              className="flex items-center gap-1 text-sm link-teal"
            >
              View All
              <ArrowRight size={14} />
            </Link>
          </div>

          {appointments.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-muted">
                No appointments found.
              </p>

              <Link
                href="/patient/book"
                className="mt-2 inline-block text-sm link-teal"
              >
                Book your first appointment
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {appointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="list-row"
                >
                  <div>
                    <p className="font-medium text-heading">
                      {formatDate(appointment.appointment_date)}
                    </p>

                    <p className="text-xs text-muted">
                      {formatTime(appointment.start_time)} -{" "}
                      {formatTime(appointment.end_time)}
                    </p>
                  </div>

                  <StatusBadge status={appointment.status} />
                </div>
              ))}
            </div>
          )}
        </div>


        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-heading">
            Quick Actions
          </h2>

          <div className="space-y-3">
            <Link
              href="/patient/book"
              className="flex items-center gap-4 rounded-lg border border-teal-200 bg-teal-50 p-4 transition hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-900/30 dark:hover:bg-teal-900/50"
            >
              <CalendarDays
                size={28}
                className="text-teal-600"
              />

              <div>
                <p className="font-medium text-teal-900 dark:text-teal-200">
                  Book Appointment
                </p>

                <p className="text-sm text-teal-700 dark:text-teal-300">
                  Schedule a visit with a doctor
                </p>
              </div>
            </Link>

            <Link
              href="/patient/notifications"
              className="action-tile"
            >
              <Bell size={28} />

              <div>
                <p className="font-medium text-heading">
                  Notifications
                </p>

                <p className="text-sm text-muted">
                  {unreadCount} unread notifications
                </p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}