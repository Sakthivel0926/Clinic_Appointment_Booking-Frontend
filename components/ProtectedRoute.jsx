"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function ProtectedRoute({
  children,
  requiredRole,
}) {
  const { user, loading } =
    useAuth();

  const router = useRouter();

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!user) {
      router.push("/login");
      return;
    }

    if (
      requiredRole &&
      user.role !== requiredRole
    ) {
      const redirectPath =
        user.role === "DOCTOR"
          ? "/doctor/dashboard"
          : user.role === "PATIENT"
            ? "/patient/dashboard"
            : "/onboarding";

      router.push(redirectPath);
      return;
    }

    if (!user.role) {
      router.push("/onboarding");
    }
  }, [
    user,
    loading,
    requiredRole,
    router,
  ]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (
    !user ||
    (requiredRole &&
      user.role !== requiredRole)
  ) {
    return null;
  }

  return children;
}