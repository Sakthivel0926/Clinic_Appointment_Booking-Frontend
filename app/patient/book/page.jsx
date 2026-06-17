"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock3,
  UserRound,
  BadgeDollarSign,
  GraduationCap,
  FileText,
  Star,
  MessageSquare,
  CheckCircle,
} from "lucide-react";
import LoadingSpinner from "@/components/LoadingSpinner";
import Alert from "@/components/Alert";
import { useAuth } from "@/context/AuthContext";
import { useNotificationContext } from "@/context/NotificationContext";
import {
  appointmentsApi,
  doctorsApi,
  availabilityApi,
  reviewsApi,
  DAYS_OF_WEEK,
} from "@/lib/api";

export default function BookAppointmentPage() {
  const { profile } = useAuth();
  const { loadNotifications } = useNotificationContext();

  const [doctors, setDoctors] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);

  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState(null);

  const [appointmentForm, setAppointmentForm] = useState({
    doctor: "",
    appointment_date: "",
    start_time: "",
    end_time: "",
    reason: "",
  });

  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: "",
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [doctorData, availabilityData] = await Promise.all([
        doctorsApi.list(),
        availabilityApi.list(),
      ]);

      setDoctors(doctorData);
      setAvailableSlots(availabilityData);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const doctor = doctors.find(
    (item) => item.id === Number(appointmentForm.doctor),
  );

  const doctorSlots = availableSlots.filter(
    (slot) =>
      slot.doctor === Number(appointmentForm.doctor) && slot.is_available,
  );

  const selectedDay = appointmentForm.appointment_date
    ? DAYS_OF_WEEK[
        new Date(`${appointmentForm.appointment_date}T00:00:00`).getDay() === 0
          ? 6
          : new Date(`${appointmentForm.appointment_date}T00:00:00`).getDay() -
            1
      ]
    : null;

  const slotsForSelectedDay = doctorSlots.filter(
    (slot) => slot.day_of_week === selectedDay,
  );

  const handleAppointmentBooking = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setBooking(true);

    try {
      await appointmentsApi.create({
        patient: profile.id,
        doctor: Number(appointmentForm.doctor),
        appointment_date: appointmentForm.appointment_date,
        start_time: appointmentForm.start_time,
        end_time: appointmentForm.end_time,
        reason: appointmentForm.reason,
        status: "PENDING",
      });

      await loadNotifications(true);

      setSuccess("Appointment booked successfully.");

      setSelectedDoctorId(Number(appointmentForm.doctor));
      setShowReviewForm(true);

      setAppointmentForm({
        doctor: "",
        appointment_date: "",
        start_time: "",
        end_time: "",
        reason: "",
      });
    } catch (error) {
      setError(error.message);
    } finally {
      setBooking(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    try {
      await reviewsApi.create({
        patient: profile.id,
        doctor: selectedDoctorId,
        rating: Number(reviewForm.rating),
        comment: reviewForm.comment,
      });

      setSuccess("Review submitted successfully.");
      setShowReviewForm(false);
    } catch (error) {
      setError(error.message);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-2xl">
      <h1 className="mb-8 flex items-center gap-3 text-2xl font-bold text-heading">
        <CalendarDays size={28} />
        Book Appointment
      </h1>

      <Alert message={error} onClose={() => setError("")} />
      <Alert type="success" message={success} onClose={() => setSuccess("")} />

      <form onSubmit={handleAppointmentBooking} className="card space-y-5">
        <div>
          <label className="label-text flex items-center gap-2">
            <UserRound size={16} />
            Select Doctor
          </label>

          <select
            required
            className="input-field"
            value={appointmentForm.doctor}
            onChange={(e) =>
              setAppointmentForm({
                ...appointmentForm,
                doctor: e.target.value,
                start_time: "",
                end_time: "",
              })
            }
          >
            <option value="">Choose Doctor</option>

            {doctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.name} • {doctor.specialization} • ₹
                {doctor.consultation_fee} • {doctor.experience_years} Years
                Experience
              </option>
            ))}
          </select>
        </div>

        {doctor && (
          <div className="rounded-lg bg-surface-muted p-4">
            <div className="space-y-2 text-sm text-body">
              <p className="flex items-center gap-2">
                <UserRound size={16} />
                <strong>Doctor:</strong> {doctor.name}
              </p>

              <p className="flex items-center gap-2">
                <BadgeDollarSign size={16} />
                <strong>Hospital:</strong> {doctor.hospital || "N/A"}
              </p>

              <p className="flex items-center gap-2">
                <GraduationCap size={16} />
                <strong>Qualification:</strong> {doctor.qualification}
              </p>

              <p className="flex items-start gap-2">
                <FileText size={16} className="mt-1" />
                <span>
                  <strong>Bio:</strong> {doctor.bio}
                </span>
              </p>

              <p className="flex items-center gap-2">
                <BadgeDollarSign size={16} />
                <strong>Consultation Fee:</strong> ₹{doctor.consultation_fee}
              </p>
            </div>
          </div>
        )}

        <div>
          <label className="label-text flex items-center gap-2">
            <CalendarDays size={16} />
            Appointment Date
          </label>

          <input
            type="date"
            required
            min={new Date().toISOString().split("T")[0]}
            className="input-field"
            value={appointmentForm.appointment_date}
            onChange={(e) =>
              setAppointmentForm({
                ...appointmentForm,
                appointment_date: e.target.value,
                start_time: "",
                end_time: "",
              })
            }
          />
        </div>

        {slotsForSelectedDay.length > 0 && (
          <div>
            <label className="label-text flex items-center gap-2">
              <Clock3 size={16} />
              Available Slots ({selectedDay})
            </label>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {slotsForSelectedDay.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() =>
                    setAppointmentForm({
                      ...appointmentForm,
                      start_time: slot.start_time,
                      end_time: slot.end_time,
                    })
                  }
                  className={`rounded-lg border px-3 py-2 text-sm transition ${
                    appointmentForm.start_time === slot.start_time
                      ? "border-teal-500 bg-teal-50 text-teal-700"
                      : "border-app hover:border-teal-300"
                  }`}
                >
                  {slot.start_time.slice(0, 5)} - {slot.end_time.slice(0, 5)}
                </button>
              ))}
            </div>
          </div>
        )}

        {appointmentForm.doctor &&
          appointmentForm.appointment_date &&
          slotsForSelectedDay.length === 0 && (
            <p className="text-sm text-amber-600">
              No available slots on this date.
            </p>
          )}

        <div>
          <label className="label-text flex items-center gap-2">
            <MessageSquare size={16} />
            Reason for Visit
          </label>

          <textarea
            required
            rows={4}
            className="input-field"
            placeholder="Describe your symptoms..."
            value={appointmentForm.reason}
            onChange={(e) =>
              setAppointmentForm({
                ...appointmentForm,
                reason: e.target.value,
              })
            }
          />
        </div>

        <button
          type="submit"
          disabled={booking || !appointmentForm.start_time}
          className="btn-primary flex w-full items-center justify-center gap-2"
        >
          <CheckCircle size={18} />

          {booking ? "Booking Appointment..." : "Book Appointment"}
        </button>
      </form>

      {showReviewForm && (
        <form onSubmit={handleReviewSubmit} className="card mt-6 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-heading">
            <Star size={20} />
            Leave a Review
          </h2>

          <div>
            <label className="label-text">Rating</label>

            <select
              className="input-field"
              value={reviewForm.rating}
              onChange={(e) =>
                setReviewForm({
                  ...reviewForm,
                  rating: e.target.value,
                })
              }
            >
              {[5, 4, 3, 2, 1].map((rating) => (
                <option key={rating} value={rating}>
                  {rating} Star{rating > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-text">Comment</label>

            <textarea
              rows={3}
              className="input-field"
              value={reviewForm.comment}
              onChange={(e) =>
                setReviewForm({
                  ...reviewForm,
                  comment: e.target.value,
                })
              }
            />
          </div>

          <div className="flex gap-3">
            <button type="submit" className="btn-primary">
              Submit Review
            </button>

            <button
              type="button"
              onClick={() => setShowReviewForm(false)}
              className="btn-secondary"
            >
              Skip
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
