"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export default function ThemeToggle({
  className = "",
}) {
  const { theme, toggleTheme } =
    useTheme();

  const isDarkMode =
    theme === "dark";

  const ThemeIcon = isDarkMode
    ? Sun
    : Moon;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`inline-flex items-center justify-center rounded-lg border border-app bg-surface p-2 text-body transition hover:bg-surface-muted focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 focus:ring-offset-[var(--app-bg)] ${className}`}
      aria-label={
        isDarkMode
          ? "Switch to light mode"
          : "Switch to dark mode"
      }
      title={
        isDarkMode
          ? "Light mode"
          : "Dark mode"
      }
    >
      <ThemeIcon size={20} />
    </button>
  );
}