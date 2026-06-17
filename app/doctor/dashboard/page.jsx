"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CalendarDays, Clock3, Hourglass } from "lucide-react";
import LoadingSpinner from "@/components/LoadingSpinner";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useNotificationContext } from "@/context/NotificationContext";
import { appointmentsApi, availabilityApi, formatDate, formatTime } from "@/lib/api";

export default function DoctorDashboard() {
  const { profile } = useAuth();
  const { unreadCount } = useNotificationContext();

  const [appointments, setAppointments] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [appointmentData, availabilityData] = await Promise.all([
          appointmentsApi.list(),
          availabilityApi.list(),
        ]);

        const doctorAppointments = appointmentData.filter(
          (appointment) => appointment.doctor === profile?.id
        );

        const doctorAvailability = availabilityData.filter(
          (slot) =>
            slot.doctor === profile?.id &&
            slot.is_available
        );

        setAppointments(
          doctorAppointments.slice(0, 5)
        );

        setAvailableSlots(
          doctorAvailability
        );
      } catch {
      } finally {
        setIsLoading(false);
      }
    }

    if (profile?.id) {
      loadDashboardData();
    }
  }, [profile]);

  if (isLoading) return <LoadingSpinner />;

  const pendingAppointments =
    appointments.filter(
      (appointment) =>
        appointment.status === "PENDING"
    );

  const todayDate =
    new Date()
      .toISOString()
      .split("T")[0];

  const todayAppointments =
    appointments.filter(
      (appointment) =>
        appointment.appointment_date ===
        todayDate
    );

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-heading">
          Doctor Dashboard
        </h1>

        <p className="text-muted">
          {profile?.specialization} •{" "}
          {profile?.qualification}
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Pending Requests"
          value={pendingAppointments.length}
          icon={<Hourglass size={22} />}
          color="amber"
        />

        <StatCard
          title="Today's Appointments"
          value={todayAppointments.length}
          icon={<CalendarDays size={22} />}
          color="teal"
        />

        <StatCard
          title="Available Slots"
          value={availableSlots.length}
          icon={<Clock3 size={22} />}
          color="blue"
        />

        <StatCard
          title="Notifications"
          value={unreadCount}
          icon={<Bell size={22} />}
          color="emerald"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-heading">
              Recent Appointments
            </h2>

            <Link
              href="/doctor/appointments"
              className="text-sm text-teal-600 hover:text-teal-700"
            >
              View All
            </Link>
          </div>

          {appointments.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">
              No appointments available.
            </p>
          ) : (
            <div className="space-y-3">
              {appointments.map(
                (appointment) => (
                  <div
                    key={appointment.id}
                    className="list-row"
                  >
                    <div>
                      <p className="text-sm font-medium text-heading">
                        Patient #
                        {appointment.patient}
                      </p>

                      <p className="text-xs text-muted">
                        {formatDate(
                          appointment.appointment_date
                        )}{" "}
                        •{" "}
                        {formatTime(
                          appointment.start_time
                        )}
                      </p>
                    </div>

                    <StatusBadge
                      status={
                        appointment.status
                      }
                    />
                  </div>
                )
              )}
            </div>
          )}
        </div>

        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-heading">
              Weekly Schedule
            </h2>

            <Link
              href="/doctor/availability"
              className="text-sm text-teal-600 hover:text-teal-700"
            >
              Manage
            </Link>
          </div>

          {availableSlots.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">
              No availability configured.{" "}
              <Link
                href="/doctor/availability"
                className="text-teal-600"
              >
                Add Slots
              </Link>
            </p>
          ) : (
            <div className="space-y-2">
              {availableSlots
                .slice(0, 5)
                .map((slot) => (
                  <div
                    key={slot.id}
                    className="list-row-muted"
                  >
                    <span className="font-medium text-body">
                      {slot.day_of_week}
                    </span>

                    <span className="text-muted">
                      {slot.start_time.slice(
                        0,
                        5
                      )}{" "}
                      –{" "}
                      {slot.end_time.slice(
                        0,
                        5
                      )}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}