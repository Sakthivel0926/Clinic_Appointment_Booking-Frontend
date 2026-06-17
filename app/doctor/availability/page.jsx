"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock, Plus, Trash2, CheckCircle2, XCircle } from "lucide-react";
import Alert from "@/components/Alert";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useAuth } from "@/context/AuthContext";
import { availabilityApi, DAYS_OF_WEEK } from "@/lib/api";

export default function DoctorAvailabilityPage() {
  const { profile } = useAuth();

  const [availabilitySlots, setAvailabilitySlots] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [availabilityForm, setAvailabilityForm] = useState({
    day_of_week: "Monday",
    start_time: "09:00",
    end_time: "17:00",
    is_available: true,
  });

  const loadAvailabilitySlots = async () => {
    try {
      const data = await availabilityApi.list();

      setAvailabilitySlots(
        data.filter(
          (slot) => slot.doctor === profile?.id
        )
      );
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (profile?.id) {
      loadAvailabilitySlots();
    }
  }, [profile]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      await availabilityApi.create({
        doctor: profile.id,
        ...availabilityForm,
      });

      setSuccessMessage(
        "Availability slot added successfully."
      );

      setAvailabilityForm({
        day_of_week: "Monday",
        start_time: "09:00",
        end_time: "17:00",
        is_available: true,
      });

      loadAvailabilitySlots();
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAvailabilityToggle = async (
    slot
  ) => {
    try {
      await availabilityApi.update(
        slot.id,
        {
          ...slot,
          is_available:
            !slot.is_available,
        }
      );

      loadAvailabilitySlots();
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  const handleDeleteSlot = async (
    slotId
  ) => {
    try {
      await availabilityApi.delete(
        slotId
      );

      setSuccessMessage(
        "Availability slot removed."
      );

      loadAvailabilitySlots();
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="max-w-3xl">
      <div className="mb-8 flex items-center gap-3">
        <CalendarDays
          size={30}
          className="text-teal-600"
        />
        <h1 className="text-2xl font-bold text-heading">
          Manage Schedule
        </h1>
      </div>

      <Alert
        message={errorMessage}
        onClose={() =>
          setErrorMessage("")
        }
      />

      <Alert
        type="success"
        message={successMessage}
        onClose={() =>
          setSuccessMessage("")
        }
      />

      <form
        onSubmit={handleSubmit}
        className="card mb-8 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Plus
            size={18}
            className="text-teal-600"
          />
          <h2 className="text-lg font-semibold text-heading">
            Add Availability
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">
              Day of Week
            </label>

            <select
              className="input-field"
              value={
                availabilityForm.day_of_week
              }
              onChange={(event) =>
                setAvailabilityForm({
                  ...availabilityForm,
                  day_of_week:
                    event.target.value,
                })
              }
            >
              {DAYS_OF_WEEK.map((day) => (
                <option
                  key={day}
                  value={day}
                >
                  {day}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-text">
              Start Time
            </label>

            <input
              type="time"
              required
              className="input-field"
              value={
                availabilityForm.start_time
              }
              onChange={(event) =>
                setAvailabilityForm({
                  ...availabilityForm,
                  start_time:
                    event.target.value,
                })
              }
            />
          </div>

          <div>
            <label className="label-text">
              End Time
            </label>

            <input
              type="time"
              required
              className="input-field"
              value={
                availabilityForm.end_time
              }
              onChange={(event) =>
                setAvailabilityForm({
                  ...availabilityForm,
                  end_time:
                    event.target.value,
                })
              }
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary inline-flex items-center gap-2"
        >
          <Plus size={16} />
          {isSubmitting
            ? "Adding..."
            : "Add Slot"}
        </button>
      </form>

      <div className="card">
        <div className="mb-4 flex items-center gap-2">
          <Clock
            size={18}
            className="text-teal-600"
          />
          <h2 className="text-lg font-semibold text-heading">
            Current Schedule
          </h2>
        </div>

        {availabilitySlots.length ===
        0 ? (
          <p className="py-8 text-center text-sm text-muted">
            No availability slots
            configured.
          </p>
        ) : (
          <div className="space-y-3">
            {availabilitySlots.map(
              (slot) => (
                <div
                  key={slot.id}
                  className="list-row flex-wrap gap-3 p-4"
                >
                  <div>
                    <p className="font-medium text-heading">
                      {
                        slot.day_of_week
                      }
                    </p>

                    <p className="text-sm text-muted">
                      {slot.start_time.slice(
                        0,
                        5
                      )}{" "}
                      –{" "}
                      {slot.end_time.slice(
                        0,
                        5
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        handleAvailabilityToggle(
                          slot
                        )
                      }
                      className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                        slot.is_available
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-surface-muted text-muted"
                      }`}
                    >
                      {slot.is_available ? (
                        <CheckCircle2 size={14} />
                      ) : (
                        <XCircle size={14} />
                      )}

                      {slot.is_available
                        ? "Available"
                        : "Unavailable"}
                    </button>

                    <button
                      onClick={() =>
                        handleDeleteSlot(
                          slot.id
                        )
                      }
                      className="btn-danger flex items-center gap-1 text-xs"
                    >
                      <Trash2 size={14} />
                      Remove
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}