"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { THEME_STORAGE_KEY } from "@/lib/constants";

export { THEME_STORAGE_KEY };

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const savedTheme =
      localStorage.getItem(THEME_STORAGE_KEY);

    const currentTheme =
      savedTheme ||
      (
        window.matchMedia(
          "(prefers-color-scheme: dark)"
        ).matches
          ? "dark"
          : "light"
      );

    setTheme(currentTheme);

    document.documentElement.classList.toggle(
      "dark",
      currentTheme === "dark"
    );
  }, []);

  const changeTheme = (newTheme) => {
    setTheme(newTheme);

    localStorage.setItem(
      THEME_STORAGE_KEY,
      newTheme
    );

    document.documentElement.classList.toggle(
      "dark",
      newTheme === "dark"
    );
  };

  const toggleTheme = () => {
    changeTheme(
      theme === "light"
        ? "dark"
        : "light"
    );
  };

  return <ThemeContext.Provider value={{ theme, toggleTheme, setTheme: changeTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const themeContext =
    useContext(ThemeContext);

  if (!themeContext) {
    throw new Error(
      "useTheme must be used within ThemeProvider"
    );
  }

  return themeContext;
}