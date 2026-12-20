"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { ThemeMode } from "@/lib/types";

interface ThemeContextValue {
  theme: ThemeMode;
  reducedMotion: boolean;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;
  setReducedMotion: (v: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  reducedMotion: false,
  setTheme: () => {},
  toggleTheme: () => {},
  setReducedMotion: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [reducedMotion, setReducedState] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("pysprint_theme") as ThemeMode | null;
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    const initial = saved || (prefersDark ? "dark" : "light");
    setThemeState(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");

    const rm = localStorage.getItem("pysprint_reduced_motion") === "true";
    setReducedState(rm);
    document.documentElement.classList.toggle("reduce-motion", rm);
  }, []);

  const setTheme = (t: ThemeMode) => {
    setThemeState(t);
    localStorage.setItem("pysprint_theme", t);
    document.documentElement.classList.toggle("dark", t === "dark");
    fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme: t }),
    }).catch(() => {});
  };

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  const setReducedMotion = (v: boolean) => {
    setReducedState(v);
    localStorage.setItem("pysprint_reduced_motion", String(v));
    document.documentElement.classList.toggle("reduce-motion", v);
    fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reducedMotion: v }),
    }).catch(() => {});
  };

  return (
    <ThemeContext.Provider value={{ theme, reducedMotion, setTheme, toggleTheme, setReducedMotion }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
