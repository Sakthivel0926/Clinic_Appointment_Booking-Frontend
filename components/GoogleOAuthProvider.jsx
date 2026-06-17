"use client";

import {createContext, useCallback, useContext, useEffect, useRef, useState,} from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";

const GoogleAuthContext = createContext(null);

let isGoogleInitialized = false;

export function useGoogleAuth() {
  return useContext(GoogleAuthContext);
}

export default function GoogleAuthProvider({ children }) {
  const pathname = usePathname();
  const googleClientId = (
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ""
  ).trim();

  const authCallback = useRef(() => {});

  const [isScriptLoaded, setIsScriptLoaded] = useState(false);

  const [isInitialized, setIsInitialized] = useState(false);

  const registerCallback = useCallback((callback) => {
    authCallback.current = callback;

    return () => {
      authCallback.current = () => {};
    };
  }, []);

  const shouldLoadGoogle = [
    "/login",
    "/register/patient",
    "/register/doctor",
  ].some((route) => pathname === route || pathname?.startsWith(route));

  useEffect(() => {
    if (
      !googleClientId ||
      !isScriptLoaded ||
      isGoogleInitialized ||
      !shouldLoadGoogle
    ) {
      if (isGoogleInitialized && !isInitialized) {
        setIsInitialized(true);
      }

      return;
    }

    if (!window.google?.accounts?.id) {
      return;
    }

    window.google.accounts.id.initialize({
      client_id: googleClientId,

      callback: (response) => {
        authCallback.current?.(response);
      },

      auto_select: false,
      cancel_on_tap_outside: true,
    });

    isGoogleInitialized = true;
    setIsInitialized(true);
  }, [googleClientId, isScriptLoaded, isInitialized, shouldLoadGoogle]);

  if (!googleClientId || !shouldLoadGoogle) {
    return (
      <GoogleAuthContext.Provider
        value={{
          registerCallback,
          scriptReady: isScriptLoaded,
          clientId: googleClientId,
          initialized: isInitialized,
        }}
      >
        {children}
      </GoogleAuthContext.Provider>
    );
  }

  return (
    <GoogleAuthContext.Provider
      value={{
        registerCallback,
        scriptReady: isScriptLoaded,
        clientId: googleClientId,
        initialized: isInitialized,
      }}
    >
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setIsScriptLoaded(true)}
      />
      {children}
    </GoogleAuthContext.Provider>
  );
}
