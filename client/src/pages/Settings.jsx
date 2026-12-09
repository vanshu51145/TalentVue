import { useState } from "react";

import {
  Bell,
  Eye,
  FileText,
  FolderKanban,
  Globe,
  Monitor,
  Moon,
  Sun,
  Volume2,
} from "lucide-react";

import {
  DEMO_LANGUAGES,
  getAppSettings,
  saveAppSettings,
} from "../utils/appSettings";
import { useDisplaySettings } from "../utils/displaySettings";

const THEME_OPTIONS = [
  { value: "system", label: "System", Icon: Monitor },
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
];

function ToggleRow({
  icon: Icon,
  title,
  description,
  checked,
  onChange,
  label,
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface-soft)] p-3 text-left transition hover:border-[var(--tv-accent-border)]"
    >
      <span className="flex min-w-0 items-start gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--tv-accent-soft)] text-[var(--tv-accent)]">
          <Icon size={16} />
        </span>

        <span className="min-w-0">
          <span className="block text-sm font-semibold text-[var(--tv-text)]">
            {title}
          </span>

          <span className="mt-0.5 block text-[11px] leading-4 text-[var(--tv-muted)]">
            {description}
          </span>
        </span>
      </span>

      <span
        className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-bold uppercase ${
          checked
            ? "bg-[var(--tv-accent-soft)] text-[var(--tv-accent)]"
            : "bg-[var(--tv-surface-strong)] text-[var(--tv-muted)]"
        }`}
      >
        {checked ? "On" : "Off"}
      </span>
    </button>
  );
}

function SliderRow({
  label,
  value,
  onChange,
}) {
  return (
    <label className="block rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface-soft)] p-3">
      <span className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-xs font-semibold text-[var(--tv-text)]">
          <Volume2
            size={15}
            className="text-[var(--tv-accent)]"
          />
          {label}
        </span>

        <span className="text-[11px] font-bold text-[var(--tv-accent)]">
          {value}%
        </span>
      </span>

      <input
        type="range"
        min="0"
        max="100"
        value={value}
        aria-label={label}
        onChange={(event) =>
          onChange(Number(event.target.value))
        }
        className="mt-3 w-full accent-[var(--tv-accent-solid)]"
      />
    </label>
  );
}

function Settings({ setActivePage }) {
  const [settings, setSettings] =
    useState(getAppSettings);

  const {
    themeMode,
    eyeProtection,
    setThemeMode,
    setEyeProtection,
  } = useDisplaySettings();

  const update = (patch) => {
    const next = saveAppSettings(patch);
    setSettings(next);
  };

  return (
    <div className="mx-auto max-w-5xl">
      <section className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--tv-accent)]">
              Preferences
            </p>

            <h1 className="mt-1.5 text-xl font-bold text-[var(--tv-text)] sm:text-2xl">
              Settings
            </h1>

            <p className="mt-1 text-xs leading-5 text-[var(--tv-muted)]">
              Control evidence, sound, language and
              appearance in one place.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActivePage("Overview")}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-[var(--tv-border)] px-3 py-2 text-xs font-semibold text-[var(--tv-muted)] transition hover:bg-[var(--tv-surface-soft)] hover:text-[var(--tv-accent)]"
          >
            Back to Overview
          </button>
        </div>
      </section>

      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <section className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 shadow-sm">
          <h2 className="text-sm font-bold text-[var(--tv-text)]">
            Interview evidence
          </h2>

          <p className="mt-1 text-[11px] text-[var(--tv-muted)]">
            Choose what every interview should include
            by default.
          </p>

          <div className="mt-3 space-y-2">
            <ToggleRow
              icon={FileText}
              label="Resume evidence"
              title="Use resume"
              description="Include uploaded resume context in questions."
              checked={settings.useResume}
              onChange={(value) =>
                update({ useResume: value })
              }
            />

            <ToggleRow
              icon={FolderKanban}
              label="Project evidence"
              title="Use project evidence"
              description="Include saved project context in questions."
              checked={settings.useProjectEvidence}
              onChange={(value) =>
                update({
                  useProjectEvidence: value,
                })
              }
            />

            <ToggleRow
              icon={FolderKanban}
              label="Project mode"
              title="Project mode"
              description="Open new interviews in Project Defence mode."
              checked={settings.projectMode}
              onChange={(value) =>
                update({ projectMode: value })
              }
            />
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 shadow-sm">
          <h2 className="text-sm font-bold text-[var(--tv-text)]">
            Sound & volume
          </h2>

          <p className="mt-1 text-[11px] text-[var(--tv-muted)]">
            Tune alerts and demo playback.
          </p>

          <div className="mt-3 space-y-2">
            <ToggleRow
              icon={Bell}
              label="Notification sound"
              title="Notification sound"
              description="Play a short tone for reminders."
              checked={settings.notificationSound}
              onChange={(value) =>
                update({
                  notificationSound: value,
                })
              }
            />

            <SliderRow
              label="Notification volume"
              value={settings.notificationVolume}
              onChange={(value) =>
                update({
                  notificationVolume: value,
                })
              }
            />

            <SliderRow
              label="Video volume"
              value={settings.videoVolume}
              onChange={(value) =>
                update({ videoVolume: value })
              }
            />

            <SliderRow
              label="Overall volume"
              value={settings.masterVolume}
              onChange={(value) =>
                update({ masterVolume: value })
              }
            />
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 shadow-sm">
          <h2 className="text-sm font-bold text-[var(--tv-text)]">
            Language
          </h2>

          <p className="mt-1 text-[11px] text-[var(--tv-muted)]">
            Choose the demo video language used across
            the app.
          </p>

          <label className="mt-3 block">
            <span className="sr-only">
              Demo language
            </span>

            <span className="flex items-center gap-2 rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface-soft)] px-3 py-2 text-xs font-semibold text-[var(--tv-text)]">
              <Globe
                size={15}
                className="text-[var(--tv-accent)]"
              />

              <select
                aria-label="Demo language"
                value={settings.language}
                onChange={(event) =>
                  update({
                    language: event.target.value,
                  })
                }
                className="w-full bg-transparent text-xs text-[var(--tv-text)] outline-none"
              >
                {DEMO_LANGUAGES.map((language) => (
                  <option
                    key={language.code}
                    value={language.code}
                  >
                    {language.label}
                  </option>
                ))}
              </select>
            </span>
          </label>
        </section>

        <section className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 shadow-sm">
          <h2 className="text-sm font-bold text-[var(--tv-text)]">
            Appearance
          </h2>

          <p className="mt-1 text-[11px] text-[var(--tv-muted)]">
            Match the app to your environment.
          </p>

          <div className="mt-3 grid grid-cols-3 gap-2">
            {THEME_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-label={`Theme ${option.label}`}
                aria-pressed={
                  themeMode === option.value
                }
                onClick={() =>
                  setThemeMode(option.value)
                }
                className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-semibold transition ${
                  themeMode === option.value
                    ? "border-[var(--tv-accent)] bg-[var(--tv-accent-solid)] text-white"
                    : "border-[var(--tv-border)] bg-[var(--tv-surface-soft)] text-[var(--tv-muted)] hover:text-[var(--tv-accent)]"
                }`}
              >
                <option.Icon size={16} />
                {option.label}
              </button>
            ))}
          </div>

          <div className="mt-2">
            <ToggleRow
              icon={Eye}
              label="Eye protection"
              title="Eye protection"
              description="Warm, low-glare screen."
              checked={eyeProtection}
              onChange={setEyeProtection}
            />
          </div>
        </section>
      </div>

      <p className="mt-3 text-center text-[10px] text-[var(--tv-muted)]">
        Changes save instantly to this browser.
      </p>
    </div>
  );
}

export default Settings;
