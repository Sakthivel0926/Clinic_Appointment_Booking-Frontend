"use client";

import { useState } from "react";
import {UserRound, Pencil, Save, X, BadgeCheck, BriefcaseMedical, Stethoscope, IndianRupee,} from "lucide-react";
import Alert from "@/components/Alert";
import { useAuth } from "@/context/AuthContext";
import { doctorsApi } from "@/lib/api";

const FIELDS = [
  {
    name: "employee_id",
    label: "Employee ID",
    type: "text",
    icon: BadgeCheck,
  },
  {
    name: "qualification",
    label: "Qualification",
    type: "text",
    icon: BriefcaseMedical,
  },
  {
    name: "specialization",
    label: "Specialization",
    type: "text",
    icon: Stethoscope,
  },
  {
    name: "hospital",
    label: "Hospital",
    type: "text",
    icon: BriefcaseMedical,
  },
  {
    name: "experience_years",
    label: "Years of Experience",
    type: "number",
    icon: BadgeCheck,
  },
  {
    name: "consultation_fee",
    label: "Consultation Fee ($)",
    type: "number",
    icon: IndianRupee,
  },
];

function createProfileForm(profile) {
  return {
    employee_id: profile?.employee_id || "",
    qualification: profile?.qualification || "",
    specialization: profile?.specialization || "",
    hospital: profile?.hospital || "",
    experience_years: profile?.experience_years || "",
    consultation_fee: profile?.consultation_fee || "",
    bio: profile?.bio || "",
  };
}

export default function DoctorProfilePage() {
  const { profile, refreshProfile } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [profileForm, setProfileForm] = useState(createProfileForm(profile));

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleEditProfile = () => {
    setErrorMessage("");
    setSuccessMessage("");
    setProfileForm(createProfileForm(profile));
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setProfileForm(createProfileForm(profile));
    setIsEditing(false);
    setErrorMessage("");
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");
    setIsSaving(true);

    try {
      await doctorsApi.update(profile.id, {
        user: profile.user,
        ...profileForm,
        experience_years: parseInt(profileForm.experience_years, 10),
      });

      await refreshProfile();

      setSuccessMessage("Profile updated successfully.");

      setIsEditing(false);
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <UserRound size={30} className="text-teal-600" />

          <h1 className="text-2xl font-bold text-heading">My Profile</h1>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={handleEditProfile}
            className="btn-secondary flex items-center gap-2"
          >
            <Pencil size={16} />
            Edit
          </button>
        )}
      </div>

      <Alert message={errorMessage} onClose={() => setErrorMessage("")} />

      <Alert
        type="success"
        message={successMessage}
        onClose={() => setSuccessMessage("")}
      />

      <form onSubmit={handleSaveProfile} className="card space-y-4">
        {FIELDS.map((field) => {
          const FieldIcon = field.icon;

          return (
            <div key={field.name}>
              <label className="mb-2 flex items-center gap-2 label-text">
                <FieldIcon size={16} />
                {field.label}
              </label>

              <input
                type={field.type}
                step={field.step}
                className="input-field"
                value={profileForm[field.name]}
                disabled={!isEditing}
                onChange={(event) =>
                  setProfileForm({
                    ...profileForm,
                    [field.name]: event.target.value,
                  })
                }
              />
            </div>
          );
        })}

        <div>
          <label className="mb-2 flex items-center gap-2 label-text">
            <UserRound size={16} />
            Bio
          </label>

          <textarea
            rows={4}
            className="input-field"
            value={profileForm.bio}
            disabled={!isEditing}
            onChange={(event) =>
              setProfileForm({
                ...profileForm,
                bio: event.target.value,
              })
            }
          />
        </div>

        {isEditing && (
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="btn-primary flex items-center gap-2"
            >
              <Save size={16} />

              {isSaving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={isSaving}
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
