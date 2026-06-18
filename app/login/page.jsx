"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Alert from "@/components/Alert";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { useAuth } from "@/context/AuthContext";

const isGoogleEnabled = Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);

export default function LoginPage() {
  const { login, loginWithGoogle } = useAuth();

  const searchParams = useSearchParams();
  const [role, setRole] = useState(null);

  useEffect(() => {
    const param = searchParams?.get?.("role") || null;

    if (param) {
      const p = String(param).toLowerCase();
      if (p === "doctor" || p === "patient") {
        setRole(p);
        return;
      }
    }

    const stored =
      typeof window !== "undefined" ? localStorage.getItem("user_role") : null;
    if (stored) {
      const s = String(stored).toLowerCase();
      if (s === "doctor" || s === "patient") {
        setRole(s);
      }
    }
  }, [searchParams]);

  const [loginForm, setLoginForm] = useState({
    username: "",
    password: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();

    setErrorMessage("");
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);

    const username = String(
      formData.get("username") || loginForm.username,
    ).trim();

    const password = String(formData.get("password") || loginForm.password);

    if (!username || !password) {
      setErrorMessage("Please enter your username/email and password.");
      setIsLoading(false);
      return;
    }

    try {
      await login(username, password);
    } catch (error) {
      setErrorMessage(
        error.message || "Invalid credentials. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async (idToken) => {
    setErrorMessage("");
    setIsGoogleLoading(true);

    try {
      await loginWithGoogle(idToken);
    } catch (error) {
      setErrorMessage(error.message || "Google sign-in failed.");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const isSubmitting = isLoading || isGoogleLoading;

  return (
    <div className="min-h-screen bg-app">
      <Navbar />

      <div className="mx-auto flex max-w-md flex-col px-4 py-16">
        <div className="card">
          <h1 className="text-2xl font-bold text-heading">Welcome Back</h1>

          <p className="mt-1 text-sm text-muted">
            {role === "doctor"
              ? "Sign in with doctor account"
              : role === "patient"
                ? "Sign in to patient account"
                : "Sign in to your account"}
          </p>

          <Alert message={errorMessage} onClose={() => setErrorMessage("")} />

          {isGoogleEnabled && (
            <>
              <div className="mt-6">
                <GoogleSignInButton
                  disabled={isSubmitting}
                  onSuccess={handleGoogleSignIn}
                  onError={setErrorMessage}
                />
              </div>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-app" />
                </div>

                <div className="relative flex justify-center text-sm">
                  <span className="divider-label px-3">
                    or sign in with email
                  </span>
                </div>
              </div>
            </>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="label-text">Username or Email</label>

              <input
                type="text"
                name="username"
                required
                autoComplete="username"
                className="input-field"
                placeholder="Enter your username or email"
                value={loginForm.username}
                onChange={(event) =>
                  setLoginForm({
                    ...loginForm,
                    username: event.target.value,
                  })
                }
              />
            </div>

            <div>
              <label className="label-text">Password</label>

              <input
                type="password"
                name="password"
                required
                autoComplete="current-password"
                className="input-field"
                value={loginForm.password}
                onChange={(event) =>
                  setLoginForm({
                    ...loginForm,
                    password: event.target.value,
                  })
                }
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full"
            >
              {isLoading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Don't have an account?{" "}
            <Link href="/register/patient" className="link-teal">
              Register as Patient
            </Link>{" "}
            or{" "}
            <Link href="/register/doctor" className="link-teal">
              Register as Doctor
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
