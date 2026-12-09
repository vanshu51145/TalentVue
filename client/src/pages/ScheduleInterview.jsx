import { useEffect, useState } from "react";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Play,
} from "lucide-react";

import {
  clearScheduledInterview,
  getInterviewSetup,
  getScheduledInterview,
  getStorageKeys,
  saveScheduledInterview,
} from "../utils/storage";

function ScheduleInterview({
  user,
  setActivePage,
}) {
  const [scheduled, setScheduled] =
    useState(() =>
      getScheduledInterview(user?.id)
    );

  const [role, setRole] = useState(
    () =>
      getInterviewSetup(user?.id)
        ?.targetRole || ""
  );

  const [when, setWhen] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const refresh = () =>
      setScheduled(
        getScheduledInterview(user?.id)
      );

    window.addEventListener(
      "talentvue:notifications",
      refresh
    );

    return () =>
      window.removeEventListener(
        "talentvue:notifications",
        refresh
      );
  }, [user?.id]);

  const handleSchedule = () => {
    const targetRole = role.trim();

    if (!targetRole) {
      setError(
        "Enter a target role before scheduling."
      );

      setSuccess("");
      return;
    }

    const reminderTime =
      new Date(when).getTime();

    if (
      !reminderTime ||
      reminderTime <= Date.now()
    ) {
      setError(
        "Choose a future date and time."
      );

      setSuccess("");
      return;
    }

    const setup =
      getInterviewSetup(user?.id) || {};

    const payload = {
      ...setup,

      targetRole,

      status: "scheduled",

      scheduledAt: new Date(
        reminderTime
      ).toISOString(),

      createdAt:
        setup.createdAt ||
        new Date().toISOString(),
    };

    saveScheduledInterview(
      user?.id,
      payload
    );

    setScheduled(payload);
    setWhen("");
    setError("");
    setSuccess(
      `Reminder set for ${new Date(
        reminderTime
      ).toLocaleString()}`
    );

    window.dispatchEvent(
      new Event("talentvue:notifications")
    );
  };

  const handleCancel = () => {
    clearScheduledInterview(user?.id);

    setScheduled(null);
    setError("");
    setSuccess(
      "Scheduled interview cancelled."
    );

    window.dispatchEvent(
      new Event("talentvue:notifications")
    );
  };

  const handleStartNow = () => {
    if (!scheduled) return;

    const keys = getStorageKeys(user?.id);

    localStorage.setItem(
      keys.pendingInterview,
      JSON.stringify({
        ...scheduled,

        status: "ready",

        sessionId: Date.now(),
      })
    );

    clearScheduledInterview(user?.id);

    setScheduled(null);

    window.dispatchEvent(
      new Event("talentvue:notifications")
    );

    setActivePage("Device Check");
  };

  return (
    <div className="mx-auto max-w-4xl">
      <section className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--tv-accent-soft)] text-[var(--tv-accent)]">
                <CalendarDays size={17} />
              </span>

              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--tv-accent)]">
                Reminder
              </span>
            </div>

            <h1 className="mt-2 text-xl font-bold text-[var(--tv-text)] sm:text-2xl">
              Schedule Interview
            </h1>

            <p className="mt-1 text-xs leading-5 text-[var(--tv-muted)]">
              Set a time to practice. The notification
              bell will remind you.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setActivePage("Overview")
            }
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-[var(--tv-border)] px-3 py-2 text-xs font-semibold text-[var(--tv-muted)] transition hover:bg-[var(--tv-surface-soft)] hover:text-[var(--tv-accent)]"
          >
            <ArrowLeft size={15} />
            Overview
          </button>
        </div>
      </section>

      {success && (
        <div className="mt-3 rounded-xl border border-[var(--tv-success)]/30 bg-[var(--tv-success-soft)] px-3 py-2.5 text-sm text-[var(--tv-success)]">
          {success}
        </div>
      )}

      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <section className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 shadow-sm">
          <h2 className="text-sm font-bold text-[var(--tv-text)]">
            New schedule
          </h2>

          <p className="mt-1 text-[11px] text-[var(--tv-muted)]">
            Role is filled from your saved setup.
          </p>

          <div className="mt-4 space-y-3">
            <label className="block">
              <span className="text-xs font-semibold text-[var(--tv-text)]">
                Target role
              </span>

              <input
                aria-label="Scheduled interview role"
                type="text"
                value={role}
                onChange={(event) =>
                  setRole(event.target.value)
                }
                placeholder="e.g. Frontend Developer"
                className="mt-1.5 w-full rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface)] px-3 py-2 text-sm text-[var(--tv-text)] outline-none transition focus:border-[var(--tv-accent)] focus:ring-4 focus:ring-[var(--tv-focus)]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[var(--tv-text)]">
                Date & time
              </span>

              <input
                id="interview-schedule"
                aria-label="Interview date and time"
                type="datetime-local"
                value={when}
                onChange={(event) =>
                  setWhen(event.target.value)
                }
                className="mt-1.5 w-full rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface)] px-3 py-2 text-sm text-[var(--tv-text)] outline-none transition focus:border-[var(--tv-accent)] focus:ring-4 focus:ring-[var(--tv-focus)]"
              />
            </label>

            {error && (
              <p className="text-xs font-medium text-[var(--tv-danger)]">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={handleSchedule}
              className="w-full rounded-xl bg-[var(--tv-accent-solid)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--tv-accent-solid-hover)]"
            >
              Schedule interview
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 shadow-sm">
          <h2 className="text-sm font-bold text-[var(--tv-text)]">
            Upcoming
          </h2>

          <p className="mt-1 text-[11px] text-[var(--tv-muted)]">
            Your next planned interview.
          </p>

          {scheduled ? (
            <div className="mt-4 rounded-xl border border-[var(--tv-accent-border)] bg-[var(--tv-accent-soft)] p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--tv-accent)]">
                Scheduled
              </p>

              <p className="mt-2 text-base font-bold text-[var(--tv-text)]">
                {scheduled.targetRole ||
                  "Mock Interview"}
              </p>

              <p className="mt-2 flex items-center gap-2 text-xs text-[var(--tv-muted)]">
                <Clock
                  size={14}
                  className="text-[var(--tv-accent)]"
                />

                {new Date(
                  scheduled.scheduledAt
                ).toLocaleString()}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleStartNow}
                  className="inline-flex items-center gap-2 rounded-lg bg-[var(--tv-accent-solid)] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[var(--tv-accent-solid-hover)]"
                >
                  <Play size={14} />
                  Start now
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-lg border border-[var(--tv-border)] px-3 py-2 text-xs font-semibold text-[var(--tv-muted)] transition hover:bg-[var(--tv-surface-soft)] hover:text-[var(--tv-danger)]"
                >
                  Cancel schedule
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--tv-border)] p-5 text-center">
              <CalendarDays
                size={24}
                className="text-[var(--tv-muted)]"
              />

              <p className="mt-2 text-sm font-semibold text-[var(--tv-text)]">
                Nothing scheduled
              </p>

              <p className="mt-1 text-xs text-[var(--tv-muted)]">
                Pick a date and time to see it here.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default ScheduleInterview;
