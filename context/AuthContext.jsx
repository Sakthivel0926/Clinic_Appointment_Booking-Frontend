"use client";

import {createContext, useContext, useEffect, useState, useCallback,} from "react";
import { useRouter } from "next/navigation";
import {authApi, getTokens, setTokens, clearTokens, decodeToken, resolveUserProfile, registerUnauthorizedCallback,} from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  const loadUser = useCallback(async () => {
    const { access } = getTokens();

    if (!access) {
      setUser(null);
      setProfile(null);
      setLoading(false);
      return;
    }

    const tokenData = decodeToken(access);

    if (!tokenData?.user_id) {
      clearTokens();
      setUser(null);
      setProfile(null);
      setLoading(false);
      return;
    }

    try {
      const userData = await resolveUserProfile(tokenData.user_id);

      setUser({
        id: tokenData.user_id,
        role: userData.role,
      });

      setProfile(userData.profile);

      localStorage.setItem("user_id", String(tokenData.user_id));
      localStorage.setItem("user_role", userData.role || "");

      if (userData.profile) {
        localStorage.setItem("profile_id", String(userData.profile.id));
      }
    } catch {
      const currentTokens = getTokens();

      if (!currentTokens.access) {
        setUser(null);
        setProfile(null);
      } else {
        setUser({
          id: tokenData.user_id,
          role: localStorage.getItem("user_role"),
        });

        setProfile(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    registerUnauthorizedCallback(() => {
      setUser(null);
      setProfile(null);
      router.push("/login");
    });

    loadUser();
  }, [loadUser, router]);

  const completeAuthentication = async (tokens, defaultRole = null) => {
    setTokens(tokens.access, tokens.refresh);

    const tokenData = decodeToken(tokens.access);

    const userData = await resolveUserProfile(tokenData.user_id);

    const role = userData.role || defaultRole;
    const profileData =
      userData.profile && userData.profile.id ? userData.profile : null;

    setUser({
      id: tokenData.user_id,
      role,
    });

    setProfile(profileData);

    localStorage.setItem("user_id", String(tokenData.user_id));

    localStorage.setItem("user_role", role || "");

    if (profileData) {
      localStorage.setItem("profile_id", String(profileData.id));
    }

    if (!profileData) {
      router.push("/onboarding");
      return;
    }

    if (role === "DOCTOR") {
      router.push("/doctor/dashboard");
      return;
    }

    if (role === "PATIENT") {
      router.push("/patient/dashboard");
      return;
    }

    router.push("/onboarding");
  };

  const login = async (username, password) => {
    const tokens = await authApi.login(username, password);

    await completeAuthentication(tokens);
  };

  const register = async (userType, formData) => {
    const result =
      userType === "doctor"
        ? await authApi.registerDoctor(formData)
        : await authApi.registerPatient(formData);

    await completeAuthentication(
      {
        access: result.access,
        refresh: result.refresh,
      },
      result.role,
    );
  };

  const loginWithGoogle = async (idToken) => {
    const result = await authApi.googleAuth(idToken, "login");

    await completeAuthentication(
      {
        access: result.access,
        refresh: result.refresh,
      },
      result.role,
    );
  };

  const registerWithGoogle = async (idToken, userType) => {
    const role = userType === "doctor" ? "DOCTOR" : "PATIENT";

    const result = await authApi.googleAuth(idToken, "register", role);

    await completeAuthentication(
      {
        access: result.access,
        refresh: result.refresh,
      },
      result.role,
    );
  };

  const logout = () => {
    clearTokens();
    setUser(null);
    setProfile(null);
    router.push("/login");
  };

  const refreshProfile = async () => {
    const userId = localStorage.getItem("user_id");

    if (!userId) {
      return;
    }

    const userData = await resolveUserProfile(Number(userId));

    setUser({
      id: Number(userId),
      role: userData.role,
    });

    setProfile(userData.profile);

    if (userData.profile) {
      localStorage.setItem("profile_id", String(userData.profile.id));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        login,
        register,
        loginWithGoogle,
        registerWithGoogle,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const auth = useContext(AuthContext);

  if (!auth) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return auth;
}
