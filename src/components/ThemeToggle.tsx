/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = "" }) => {
  const [isDark, setIsDark] = useState<boolean>(() => {
    // Sync state on boot
    const stored = localStorage.getItem("edu_dark_mode");
    if (stored) {
      return stored === "true";
    }
    // Optional fallback: system settings
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    const htmlElement = document.documentElement;
    if (isDark) {
      htmlElement.classList.add("dark");
      localStorage.setItem("edu_dark_mode", "true");
    } else {
      htmlElement.classList.remove("dark");
      localStorage.setItem("edu_dark_mode", "false");
    }
  }, [isDark]);

  return (
    <button
      id="theme_mode_toggle"
      onClick={() => setIsDark(!isDark)}
      className={`p-2 rounded-xl border border-stone-150 bg-white hover:bg-stone-50 text-stone-700 cursor-pointer flex items-center justify-center transition-all duration-150 hover:scale-105 active:scale-95 shadow-xs ${className}`}
      title={isDark ? "Enable professional light theme" : "Enable immersive dark theme"}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-amber-500 animate-pulse" />
      ) : (
        <Moon className="h-4 w-4 text-stone-700" />
      )}
    </button>
  );
};
