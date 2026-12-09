import { createContext, useContext } from "react";

export const THEME_KEY = "talentVueThemeMode";
export const EYE_KEY = "talentVueEyeProtection";

export const DisplayContext = createContext(null);

export const readSetting = (key, fallback) => {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
};

export const writeSetting = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    return;
  }
};

export const getSystemTheme = () => {
  if (
    typeof window !== "undefined" &&
    window.matchMedia?.(
      "(prefers-color-scheme: dark)"
    ).matches
  ) {
    return "dark";
  }

  return "light";
};

export function useDisplaySettings() {
  const context = useContext(
    DisplayContext
  );

  if (!context) {
    throw new Error(
      "useDisplaySettings must be used inside DisplaySettingsProvider"
    );
  }

  return context;
}
