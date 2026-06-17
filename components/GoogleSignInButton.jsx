"use client";

import { useEffect, useRef } from "react";
import { useGoogleAuth } from "@/components/GoogleOAuthProvider";

export default function GoogleSignInButton({
  label = "Continue with Google",
  disabled = false,
  onSuccess,
  onError,
}) {
  const googleButtonRef = useRef(null);

  const isButtonRendered = useRef(false);

  const googleAuth = useGoogleAuth();

  useEffect(() => {
    if (!googleAuth?.registerCallback) {
      return;
    }

    return googleAuth.registerCallback(
      (googleResponse) => {
        if (googleResponse?.credential) {
          onSuccess?.(
            googleResponse.credential
          );

          return;
        }

        onError?.(
          "Google sign-in did not return a credential."
        );
      }
    );
  }, [googleAuth, onSuccess, onError]);

  useEffect(() => {
    if (
      !googleAuth?.initialized ||
      !googleButtonRef.current ||
      !window.google?.accounts?.id ||
      isButtonRendered.current
    ) {
      return;
    }

    googleButtonRef.current.innerHTML = "";

    window.google.accounts.id.renderButton(
      googleButtonRef.current,
      {
        type: "standard",
        theme: "outline",
        size: "large",
        text:
          label === "Continue with Google"
            ? "continue_with"
            : "signin_with",
        width: 360,
      }
    );

    isButtonRendered.current = true;

    const buttonElement =
      googleButtonRef.current;

    return () => {
      isButtonRendered.current = false;

      if (buttonElement) {
        buttonElement.innerHTML = "";
      }
    };
  }, [googleAuth?.initialized, label]);

  if (!googleAuth?.clientId) {
    return null;
  }

  return (
    <div
      ref={googleButtonRef}
      className={`flex justify-center ${
        disabled
          ? "pointer-events-none opacity-50"
          : ""
      }`}
    />
  );
}