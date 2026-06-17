"use client";

import { useEffect, useState } from "react";
import { CalendarDays, UserRound, CircleCheck, CircleX, Clock3, ClipboardCheck } from "lucide-react";
import LoadingSpinner from "@/components/LoadingSpinner";
import Alert from "@/components/Alert";
import StatusBadge from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useNotificationContext } from "@/context/NotificationContext";
import { appointmentsApi, patientsApi, APPOINTMENT_STATUSES, formatDate, formatTime } from "@/lib/api";

const statusIcons = {
  PENDING: Clock3,
  CONFIRMED: CircleCheck,
  CANCELLED: CircleX,
  COMPLETED: ClipboardCheck,
};

export default function DoctorAppointmentsPage() {
  const { profile } = useAuth();

  const { loadNotifications } =
    useNotificationContext();

  const [
    doctorAppointments,
    setDoctorAppointments,
  ] = useState([]);

  const [
    patientRecords,
    setPatientRecords,
  ] = useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const loadAppointments =
    async () => {
      try {
        const [
          appointmentData,
          patientData,
        ] = await Promise.all([
          appointmentsApi.list(),
          patientsApi.list(),
        ]);

        const filteredAppointments =
          appointmentData
            .filter(
              (appointment) =>
                appointment.doctor ===
                profile?.id
            )
            .sort(
              (firstAppointment,
                secondAppointment) =>
                new Date(
                  secondAppointment.appointment_date
                ) -
                new Date(
                  firstAppointment.appointment_date
                )
            );

        setDoctorAppointments(
          filteredAppointments
        );

        setPatientRecords(
          patientData
        );
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    if (profile?.id) {
      loadAppointments();
    }
  }, [profile]);

  const getPatientDetails = (
    patientId
  ) => {
    const patient =
      patientRecords.find(
        (patient) =>
          patient.id === patientId
      );

    return patient
      ? `${patient.gender}, ${patient.blood_group}`
      : `Patient #${patientId}`;
  };

  const updateAppointmentStatus =
    async (
      appointmentId,
      status
    ) => {
      try {
        const appointment =
          doctorAppointments.find(
            (appointment) =>
              appointment.id ===
              appointmentId
          );

        await appointmentsApi.update(
          appointmentId,
          {
            ...appointment,
            status,
          }
        );

        setSuccess(
          `Appointment marked as ${status.toLowerCase()}. The patient has been notified.`
        );

        await loadNotifications(
          true
        );

        loadAppointments();
      } catch (error) {
        setError(error.message);
      }
    };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <h1 className="mb-8 flex items-center gap-3 text-2xl font-bold text-heading">
        <CalendarDays size={28} />
        Appointments
      </h1>

      <Alert
        message={error}
        onClose={() =>
          setError("")
        }
      />

      <Alert
        type="success"
        message={success}
        onClose={() =>
          setSuccess("")
        }
      />

      {doctorAppointments.length ===
      0 ? (
        <div className="card py-12 text-center text-muted">
          No appointments yet.
        </div>
      ) : (
        <div className="space-y-4">
          {doctorAppointments.map(
            (appointment) => (
              <div
                key={appointment.id}
                className="card"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <UserRound
                        size={18}
                      />

                      <h3 className="font-semibold text-heading">
                        {getPatientDetails(
                          appointment.patient
                        )}
                      </h3>

                      <StatusBadge
                        status={
                          appointment.status
                        }
                      />
                    </div>

                    <p className="mt-2 text-sm text-body">
                      {formatDate(
                        appointment.appointment_date
                      )}{" "}
                      ·{" "}
                      {formatTime(
                        appointment.start_time
                      )}{" "}
                      –{" "}
                      {formatTime(
                        appointment.end_time
                      )}
                    </p>

                    {appointment.reason && (
                      <p className="mt-1 text-sm text-muted">
                        Reason:{" "}
                        {
                          appointment.reason
                        }
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {APPOINTMENT_STATUSES.filter(
                      (
                        status
                      ) =>
                        status !==
                        appointment.status
                    ).map(
                      (status) => {
                        const StatusIcon =
                          statusIcons[
                            status
                          ];

                        return (
                          <button
                            key={
                              status
                            }
                            onClick={() =>
                              updateAppointmentStatus(
                                appointment.id,
                                status
                              )
                            }
                            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                              status ===
                              "CONFIRMED"
                                ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                                : status ===
                                    "CANCELLED"
                                  ? "bg-red-100 text-red-700 hover:bg-red-200"
                                  : status ===
                                      "COMPLETED"
                                    ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                                    : "bg-amber-100 text-amber-700 hover:bg-amber-200"
                            }`}
                          >
                            <StatusIcon
                              size={
                                14
                              }
                            />

                            {status}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}