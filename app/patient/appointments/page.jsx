"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock3,
  UserRound,
  XCircle,
  Building,
} from "lucide-react";
import LoadingSpinner from "@/components/LoadingSpinner";
import Alert from "@/components/Alert";
import StatusBadge from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useNotificationContext } from "@/context/NotificationContext";
import { appointmentsApi, doctorsApi, formatDate, formatTime } from "@/lib/api";

export default function PatientAppointmentsPage() {
  const { profile } = useAuth();
  const { loadNotifications } = useNotificationContext();

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (profile?.id) {
      fetchData();
    }
  }, [profile]);

  const fetchData = async () => {
    try {
      const [appointmentData, doctorData] = await Promise.all([
        appointmentsApi.list(),
        doctorsApi.list(),
      ]);

      const patientAppointments = appointmentData.filter(
        (appointment) => appointment.patient === profile.id,
      );

      setAppointments(patientAppointments);
      setDoctors(doctorData);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const getDoctorDetails = (doctorId) => {
    const doctor = doctors.find((doc) => doc.id === doctorId);

    if (!doctor) {
      return {
        name: `Doctor #${doctorId}`,
        hospital: "N/A",
      };
    }

    return {
      name: doctor.name || doctor.specialization || `Doctor #${doctorId}`,
      hospital: doctor.hospital || "N/A",
    };
  };

  const cancelAppointment = async (appointment) => {
    try {
      await appointmentsApi.update(appointment.id, {
        ...appointment,
        status: "CANCELLED",
      });

      setSuccess("Appointment cancelled successfully.");
      await loadNotifications(true);
      fetchData();
    } catch (error) {
      setError(error.message);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-heading">My Appointments</h1>

      <Alert message={error} onClose={() => setError("")} />
      <Alert type="success" message={success} onClose={() => setSuccess("")} />

      {appointments.length === 0 ? (
        <div className="card py-12 text-center text-muted">
          No appointments found.
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((appointment) => {
            const doctorInfo = getDoctorDetails(appointment.doctor);
            return (
              <div key={appointment.id} className="card">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-start gap-2">
                      <UserRound size={18} className="flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <h3 className="font-semibold text-heading">
                          {doctorInfo.name}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center font-semibold gap-2 text-sm">
                      <Building size={16} className="flex-shrink-0" />
                      <span>{doctorInfo.hospital}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-body">
                      <CalendarDays size={16} className="flex-shrink-0" />
                      <span>{formatDate(appointment.appointment_date)}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-body">
                      <Clock3 size={16} className="flex-shrink-0" />
                      <span>
                        {formatTime(appointment.start_time)} -{" "}
                        {formatTime(appointment.end_time)}
                      </span>
                    </div>

                    {appointment.reason && (
                      <p className="text-sm text-muted">
                        <strong>Reason:</strong> {appointment.reason}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <StatusBadge status={appointment.status} />
                    {(appointment.status === "PENDING" ||
                      appointment.status === "CONFIRMED") && (
                      <button
                        onClick={() => cancelAppointment(appointment)}
                        className="btn-danger flex items-center gap-2 text-sm"
                      >
                        <XCircle size={16} />
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
