"use client";

import { useState } from "react";
import { User, CalendarDays, HeartPulse, MapPin, Droplets, ShieldAlert, Pencil, Save, X } from "lucide-react";
import Alert from "@/components/Alert";
import { useAuth } from "@/context/AuthContext";
import { patientsApi } from "@/lib/api";

const FIELDS = [
  { name: "date_of_birth", label: "Date of Birth", type: "date" },
  { name: "gender", label: "Gender", type: "text" },
  { name: "address", label: "Address", type: "text" },
  { name: "blood_group", label: "Blood Group", type: "text" },
  { name: "allergies", label: "Allergies", type: "text" },
];

const PROFILE_FIELDS = [
  {
    name: "date_of_birth",
    label: "Date of Birth",
    type: "date",
    icon: CalendarDays,
  },
  {
    name: "gender",
    label: "Gender",
    type: "text",
    icon: User,
  },
  {
    name: "address",
    label: "Address",
    type: "text",
    icon: MapPin,
  },
  {
    name: "blood_group",
    label: "Blood Group",
    type: "text",
    icon: Droplets,
  },
  {
    name: "allergies",
    label: "Allergies",
    type: "text",
    icon: ShieldAlert,
  },
];

const getInitialFormData = (profile) => ({
  date_of_birth: profile?.date_of_birth || "",
  gender: profile?.gender || "",
  address: profile?.address || "",
  blood_group: profile?.blood_group || "",
  allergies: profile?.allergies || "",
});

export default function PatientProfilePage() {
  const { profile, refreshProfile } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(
    getInitialFormData(profile)
  );

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const startEditing = () => {
    setError("");
    setSuccess("");
    setFormData(getInitialFormData(profile));
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setFormData(getInitialFormData(profile));
    setIsEditing(false);
    setError("");
  };

  const handleChange = (field, value) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await patientsApi.update(profile.id, {
        user: profile.user,
        ...formData,
      });

      await refreshProfile();

      setSuccess("Profile updated successfully.");
      setIsEditing(false);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">

      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <HeartPulse
            size={28}
            className="text-teal-600"
          />

          <div>
            <h1 className="text-2xl font-bold text-heading">
              My Profile
            </h1>

            <p className="text-sm text-muted">
              Manage your personal information.
            </p>
          </div>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={startEditing}
            className="btn-secondary flex items-center gap-2"
          >
            <Pencil size={16} />
            Edit Profile
          </button>
        )}
      </div>

      <Alert
        message={error}
        onClose={() => setError("")}
      />

      <Alert
        type="success"
        message={success}
        onClose={() => setSuccess("")}
      />


      <form
        onSubmit={handleSubmit}
        className="card space-y-5"
      >
        {PROFILE_FIELDS.map((field) => {
          const Icon = field.icon;

          return (
            <div key={field.name}>
              <label className="label-text flex items-center gap-2">
                <Icon size={16} />
                {field.label}
              </label>

              <input
                type={field.type}
                className="input-field"
                value={formData[field.name]}
                disabled={!isEditing}
                onChange={(e) =>
                  handleChange(field.name, e.target.value)
                }
              />
            </div>
          );
        })}

        {isEditing && (
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary flex items-center gap-2"
            >
              <Save size={16} />

              {saving
                ? "Saving Changes..."
                : "Save Changes"}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={cancelEditing}
              className="btn-secondary flex items-center gap-2"
            >
              <X size={16} />
              Cancel
            </button>
          </div>
        )}
      </form>
    </div>
  );
}