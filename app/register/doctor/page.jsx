"use client";

import { useState } from "react";
import Link from "next/link";
import { Stethoscope, User, Mail, Lock, Phone, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Alert from "@/components/Alert";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { useAuth } from "@/context/AuthContext";


const REGISTRATION_FIELDS = [
  {
    name: "username",
    label: "Username",
    type: "text",
    autoComplete: "username",
    icon: User,
  },
  {
    name: "email",
    label: "Email Address",
    type: "email",
    autoComplete: "email",
    icon: Mail,
  },
  {
    name: "password",
    label: "Password",
    type: "password",
    autoComplete: "new-password",
    icon: Lock,
  },
  {
    name: "phone_number",
    label: "Phone Number",
    type: "tel",
    autoComplete: "tel",
    icon: Phone,
  },
];

const googleEnabled = Boolean(
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
);

export default function RegisterDoctorPage() {
  const { register, registerWithGoogle } = useAuth();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    phone_number: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const isSubmitting = loading || googleLoading;

  const handleChange = (field, value) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleRegister = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await register("doctor", {
        username: formData.username.trim(),
        email: formData.email.trim(),
        password: formData.password,
        phone_number: formData.phone_number.trim(),
      });
    } catch (error) {
      setError(
        error.message || "Unable to create account."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = async (token) => {
    setError("");
    setGoogleLoading(true);

    try {
      await registerWithGoogle(token, "doctor");
    } catch (error) {
      setError(
        error.message || "Google registration failed."
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-app">
      <Navbar />

      <div className="mx-auto max-w-md px-4 py-16">
        <div className="card">
          {/* Header */}

          <div className="mb-6 text-center">
            <div className="mb-3 flex justify-center">
              <Stethoscope
                size={40}
                className="text-teal-600"
              />
            </div>

            <h1 className="text-2xl font-bold text-heading">
              Doctor Registration
            </h1>

            <p className="mt-2 text-sm text-muted">
              Join our healthcare platform and manage
              appointments efficiently.
            </p>
          </div>

          <Alert
            message={error}
            onClose={() => setError("")}
          />

          {/* Google Sign Up */}

          <div className="mt-6">
            <GoogleSignInButton
              disabled={isSubmitting}
              onSuccess={handleGoogleRegister}
              onError={setError}
            />
          </div>

          {/* Divider */}

          {googleEnabled && (
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-app" />
              </div>

              <div className="relative flex justify-center">
                <span className="divider-label px-3 text-sm">
                  Or continue with email
                </span>
              </div>
            </div>
          )}

          {/* Registration Form */}

          <form
            onSubmit={handleRegister}
            className="space-y-4"
          >
            {REGISTRATION_FIELDS.map((field) => {
              const Icon = field.icon;

              return (
                <div key={field.name}>
                  <label className="label-text flex items-center gap-2">
                    <Icon size={16} />
                    {field.label}
                  </label>

                  <input
                    type={field.type}
                    name={field.name}
                    autoComplete={field.autoComplete}
                    required
                    className="input-field"
                    value={formData[field.name]}
                    onChange={(e) =>
                      handleChange(
                        field.name,
                        e.target.value
                      )
                    }
                  />
                </div>
              );
            })}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex w-full items-center justify-center gap-2"
            >
              <ArrowRight size={18} />

              {loading
                ? "Creating Account..."
                : "Create Account"}
            </button>
          </form>

          {/* Login Link */}

          <p className="mt-6 text-center text-sm text-muted">
            Already have an account?{" "}
            <Link
              href="/login"
              className="link-teal font-medium"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}