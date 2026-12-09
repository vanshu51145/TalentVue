import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ChevronDown,
  Eye,
  Monitor,
  Moon,
  Sun,
} from "lucide-react";

import {
  DisplayContext,
  EYE_KEY,
  THEME_KEY,
  getSystemTheme,
  readSetting,
  useDisplaySettings,
  writeSetting,
} from "../utils/displaySettings";

export function DisplaySettingsProvider({
  children,
}) {
  const [themeMode, setThemeModeState] = useState(
    () => {
      const saved = readSetting(
        THEME_KEY,
        "system"
      );

      return ["system", "light", "dark"].includes(
        saved
      )
        ? saved
        : "system";
    }
  );

  const [systemTheme, setSystemTheme] =
    useState(getSystemTheme);

  const [eyeProtection, setEyeProtectionState] =
    useState(
      () =>
        readSetting(EYE_KEY, "off") === "on"
    );

  useEffect(() => {
    const media = window.matchMedia?.(
      "(prefers-color-scheme: dark)"
    );

    if (!media) {
      return;
    }

    const handleChange = (event) => {
      setSystemTheme(
        event.matches ? "dark" : "light"
      );
    };

    if (media.addEventListener) {
      media.addEventListener(
        "change",
        handleChange
      );

      return () =>
        media.removeEventListener(
          "change",
          handleChange
        );
    }

    media.addListener(handleChange);

    return () =>
      media.removeListener(handleChange);
  }, []);

  const resolvedTheme =
    themeMode === "system"
      ? systemTheme
      : themeMode;

  useEffect(() => {
    document.documentElement.dataset.theme =
      resolvedTheme;
    document.documentElement.dataset.eye =
      eyeProtection ? "on" : "off";
    document.documentElement.style.colorScheme =
      resolvedTheme;
  }, [resolvedTheme, eyeProtection]);

  const updateThemeMode = (mode) => {
    setThemeModeState(mode);
    writeSetting(THEME_KEY, mode);
  };

  const updateEyeProtection = (enabled) => {
    setEyeProtectionState(enabled);
    writeSetting(EYE_KEY, enabled ? "on" : "off");
  };

  const value = useMemo(
    () => ({
      themeMode,
      resolvedTheme,
      eyeProtection,
      setThemeMode: updateThemeMode,
      setEyeProtection: updateEyeProtection,
    }),
    [themeMode, resolvedTheme, eyeProtection]
  );

  return (
    <DisplayContext.Provider value={value}>
      {children}
    </DisplayContext.Provider>
  );
}

const THEME_OPTIONS = [
  {
    value: "system",
    label: "System",
    Icon: Monitor,
  },
  {
    value: "light",
    label: "Light",
    Icon: Sun,
  },
  {
    value: "dark",
    label: "Dark",
    Icon: Moon,
  },
];

export function DisplayControls() {
  const {
    themeMode,
    resolvedTheme,
    eyeProtection,
    setThemeMode,
    setEyeProtection,
  } = useDisplaySettings();

  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpen(false);
        }
      }}
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget
          )
        ) {
          setOpen(false);
        }
      }}
    >
      <div className="flex items-center">
        <button
          type="button"
          title={
            resolvedTheme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          aria-label={
            resolvedTheme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          onClick={() => {
            setThemeMode(
              resolvedTheme === "dark"
                ? "light"
                : "dark"
            );

            setOpen(false);
          }}
          className="flex h-9 w-9 items-center justify-center rounded-l-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-indigo-300 hover:text-indigo-600"
        >
          {resolvedTheme === "dark" ? (
            <Moon size={18} />
          ) : (
            <Sun size={18} />
          )}
        </button>

        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          title="Display options"
          aria-label="Display options"
          onClick={() =>
            setOpen((current) => !current)
          }
          className="-ml-px flex h-9 w-7 items-center justify-center rounded-r-lg border border-slate-200 border-l-0 bg-white text-slate-500 shadow-sm transition hover:text-indigo-600"
        >
          <ChevronDown size={14} />
        </button>
      </div>

      {open && (
        <div
          role="dialog"
          aria-label="Display settings"
          onMouseDown={(event) =>
            event.preventDefault()
          }
          className="absolute right-0 z-50 mt-2 max-h-[calc(100vh-6rem)] w-[min(18rem,calc(100vw-1.5rem))] overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-indigo-600">
              Appearance
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              System follows this device
              automatically.
            </p>

            <div className="mt-3 grid grid-cols-3 gap-1.5">
              {THEME_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={
                    themeMode === option.value
                  }
                  onClick={() =>
                    setThemeMode(option.value)
                  }
                  className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                    themeMode === option.value
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
                  }`}
                >
                  <option.Icon size={16} />

                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={eyeProtection}
            onClick={() =>
              setEyeProtection(!eyeProtection)
            }
            className="mt-3 flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-2.5 py-2.5 text-left transition hover:border-indigo-300"
          >
            <span className="flex items-start gap-2">
              <Eye
                size={16}
                className="mt-0.5 shrink-0 text-indigo-600"
              />

              <span>
                <span className="block text-xs font-semibold text-slate-700">
                  Eye protection
                </span>

                <span className="mt-0.5 block text-[11px] leading-4 text-slate-500">
                  Warm, low-glare screen
                </span>
              </span>
            </span>

            <span
              className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                eyeProtection
                  ? "bg-indigo-50 text-indigo-600"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {eyeProtection ? "On" : "Off"}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
