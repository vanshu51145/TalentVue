import { useEffect, useRef, useState } from "react";

import {
  APP_SETTINGS_EVENT,
  DEMO_LANGUAGES,
  getAppSettings,
  getEffectiveVolume,
  saveAppSettings,
} from "../../utils/appSettings";

import {
  calculateInterviewScore,
  formatInterviewDate,
  getDashboardStats,
  getInterviewHistory,
  getProjects,
  getResume,
  seedDemoData,
  setLatestCompletedInterview,
} from "../../utils/storage";

function DashboardOverview({
  user,
  setActivePage,
}) {
  const [, setRefresh] = useState(0);
  const [settings, setSettings] =
    useState(getAppSettings);
  const [demoPlaying, setDemoPlaying] =
    useState(false);
  const demoVideoRef = useRef(null);

  useEffect(() => {
    const refreshSettings = () =>
      setSettings(getAppSettings());

    window.addEventListener(
      APP_SETTINGS_EVENT,
      refreshSettings
    );

    return () =>
      window.removeEventListener(
        APP_SETTINGS_EVENT,
        refreshSettings
      );
  }, []);

  const selectedLanguage =
    DEMO_LANGUAGES.find(
      (language) =>
        language.code === settings.language
    ) || DEMO_LANGUAGES[0];

  const data = (() => {
    const stats = getDashboardStats(user.id);
    const history = getInterviewHistory(user.id);
    const resume = getResume(user.id);
    const projects = getProjects(user.id);

    return {
      stats,
      history,
      resume,
      projects,
    };
  })();

  const {
    stats,
    history,
    resume,
    projects,
  } = data;

  const recentInterviews = [...history]
    .reverse()
    .slice(0, 3);

  const readinessItems = [
    {
      title: "Account",
      completed: true,
    },
    {
      title: "Resume",
      completed: stats.resumeUploaded,
    },
    {
      title: "Project",
      completed: stats.projectCount > 0,
    },
    {
      title: "First round",
      completed: stats.firstInterviewDone,
    },
  ];

  const readinessCompleted =
    readinessItems.filter(
      (item) => item.completed
    ).length;

  const readinessPercent = Math.min(
    Math.max(stats.profileReadiness, 0),
    100
  );

  const nextStep = !stats.resumeUploaded
    ? {
        title: "Upload resume",
        body: "Add your resume to make the next round more personal and role-specific.",
        page: "Resume",
      }
    : stats.projectCount === 0
    ? {
        title: "Add project",
        body: "Project evidence helps the interviewer ask deeper, practical questions.",
        page: "Projects",
      }
    : !stats.firstInterviewDone
    ? {
        title: "Start first round",
        body: "Your profile has enough context. Run a short practice round to get a baseline score.",
        page: "Start Interview",
      }
    : {
        title: "Review last report",
        body: "Open your latest result and fix the weakest answer before the next round.",
        page: "Interviews",
      };

  const firstName =
    user.name?.split(" ")[0] || "User";

  const handleDemoData = () => {
    seedDemoData(user);

    setRefresh(
      (previous) => previous + 1
    );
  };

  const playDemo = () => {
    const video = demoVideoRef.current;

    if (!video) return;

    setDemoPlaying(true);

    const playPromise = video.play();

    if (playPromise?.catch) {
      playPromise.catch(() => {
        setDemoPlaying(false);
      });
    }
  };

  const changeDemoLanguage = (event) => {
    setDemoPlaying(false);
    saveAppSettings({
      language: event.target.value,
    });
  };

  const openReport = (interview) => {
    setLatestCompletedInterview(
      user.id,
      interview
    );

    setActivePage("Interview Result");
  };

  return (
    <div className="space-y-4">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--tv-accent)]"></span>

            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--tv-muted)]">
              Overview
            </p>
          </div>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--tv-text)]">
            Good to see you, {firstName}
          </h1>

          <p className="mt-1 text-sm text-[var(--tv-muted)]">
            Your preparation, at a glance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {history.length === 0 &&
            projects.length === 0 &&
            !resume && (
              <button
                onClick={handleDemoData}
                className="rounded-lg border border-[var(--tv-border)] px-4 py-2 text-sm font-semibold text-[var(--tv-muted)] transition hover:border-[var(--tv-accent-border)] hover:text-[var(--tv-accent)]"
              >
                Load demo data
              </button>
            )}

          <button
            onClick={() =>
              setActivePage("Start Interview")
            }
            className="rounded-lg bg-[var(--tv-accent-solid)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--tv-accent-solid-hover)]"
          >
            Start interview
          </button>
        </div>
      </section>

      <section>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--tv-muted)]">
              Demo video
            </p>

            <span className="text-[10px] text-[var(--tv-muted)]">
              {selectedLanguage.label}
            </span>
          </div>

          <label className="flex items-center gap-2 rounded-lg border border-[var(--tv-border)] bg-[var(--tv-surface)] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--tv-muted)]">
            Language

            <select
              aria-label="Demo video language"
              value={selectedLanguage.code}
              onChange={changeDemoLanguage}
              className="bg-transparent text-[11px] font-semibold text-[var(--tv-text)] outline-none"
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
          </label>
        </div>

        <div className="relative h-[240px] overflow-hidden rounded-2xl border border-[var(--tv-border)] bg-slate-950 sm:h-[340px]">
          <video
            ref={demoVideoRef}
            key={selectedLanguage.code}
            className="h-full w-full object-cover"
            controls={demoPlaying}
            playsInline
            preload="metadata"
            volume={getEffectiveVolume(
              settings.videoVolume
            )}
            poster="/videos/interview-demo-poster.jpg"
            onPlay={() => setDemoPlaying(true)}
            onEnded={() => setDemoPlaying(false)}
          >
            <source
              src={`/videos/interview-demo-${selectedLanguage.code}.mp4`}
              type="video/mp4"
            />

            Your browser does not support the video tag.
          </video>

          {!demoPlaying && (
            <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/10 p-5 sm:p-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/80 backdrop-blur">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                  Product demo
                </span>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-xl text-white">
                  <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                    See how an AI interview actually feels
                  </h2>

                  <p className="mt-1.5 max-w-lg text-sm leading-5 text-white/65">
                    A short walkthrough of the setup, live
                    questions and feedback you get after
                    every round.
                  </p>
                </div>

                <button
                  onClick={playDemo}
                  className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-white/90"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-950 text-[10px] text-white">
                    ▶
                  </span>
                  Play demo
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--tv-muted)]">
                Practice readiness
              </p>

              <p className="mt-2 text-2xl font-semibold tracking-tight text-[var(--tv-text)]">
                {readinessPercent}% ready
              </p>

              <p className="mt-1 text-[11px] text-[var(--tv-muted)]">
                {readinessCompleted}/4 profile steps complete
              </p>
            </div>

            <div
              className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full"
              style={{
                background: `conic-gradient(var(--tv-accent-solid) ${
                  readinessPercent * 3.6
                }deg, var(--tv-surface-strong) 0)`,
              }}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--tv-surface)] text-sm font-semibold text-[var(--tv-text)]">
                {readinessPercent}%
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs leading-5 text-[var(--tv-muted)]">
            {nextStep.body}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2">
            {readinessItems.map((item) => (
              <div
                key={item.title}
                className="flex items-center gap-2 rounded-lg bg-[var(--tv-surface-soft)] px-2.5 py-2 text-[11px] font-medium text-[var(--tv-muted)]"
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    item.completed
                      ? "bg-[var(--tv-accent-solid)]"
                      : "bg-[var(--tv-border)]"
                  }`}
                ></span>

                {item.title}
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              onClick={() =>
                setActivePage(nextStep.page)
              }
              className="rounded-lg bg-[var(--tv-accent-solid)] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[var(--tv-accent-solid-hover)]"
            >
              {nextStep.title}
            </button>

            <button
              onClick={() =>
                setActivePage("Start Interview")
              }
              className="rounded-lg border border-[var(--tv-border)] px-3.5 py-2 text-xs font-semibold text-[var(--tv-muted)] transition hover:border-[var(--tv-accent-border)] hover:text-[var(--tv-accent)]"
            >
              Start interview
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-border)]">
          <StatTile
            label="Interviews"
            value={stats.interviewCount}
            hint="completed"
          />

          <StatTile
            label="Avg score"
            value={
              stats.interviewCount
                ? `${stats.averageScore}%`
                : "--"
            }
            hint="all rounds"
          />

          <StatTile
            label="Projects"
            value={stats.projectCount}
            hint="evidence"
          />

          <StatTile
            label="Streak"
            value={stats.practiceStreak}
            hint="days"
          />
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)]">
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-[var(--tv-text)]">
              Recent interviews
            </h2>

            <p className="mt-0.5 text-[11px] text-[var(--tv-muted)]">
              Latest practice attempts
            </p>
          </div>

          {history.length > 0 && (
            <button
              onClick={() =>
                setActivePage("Interviews")
              }
              className="text-[11px] font-semibold text-[var(--tv-accent)] hover:underline"
            >
              View all
            </button>
          )}
        </div>

        {recentInterviews.length === 0 ? (
          <div className="border-t border-[var(--tv-border)] px-5 py-10 text-center">
            <p className="text-sm font-semibold text-[var(--tv-text)]">
              No interviews yet
            </p>

            <p className="mt-1 text-xs text-[var(--tv-muted)]">
              Start your first practice or load demo
              data.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--tv-border)]">
            {recentInterviews.map((interview) => (
              <div
                key={interview.sessionId}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--tv-accent-soft)] text-[11px] font-bold text-[var(--tv-accent)]">
                    {interview.setup?.interviewType?.charAt(
                      0
                    ) || "I"}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--tv-text)]">
                      {interview.setup?.targetRole ||
                        "Interview"}
                    </p>

                    <p className="mt-0.5 text-[11px] text-[var(--tv-muted)]">
                      {interview.setup?.interviewType}
                      {" · "}
                      {interview.setup?.difficulty}
                      {" · "}
                      {formatInterviewDate(
                        interview.completedAt
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="rounded-full bg-[var(--tv-accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--tv-accent)]">
                    {calculateInterviewScore(
                      interview
                    )}
                    %
                  </span>

                  <button
                    onClick={() =>
                      openReport(interview)
                    }
                    className="rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-[var(--tv-muted)] transition hover:bg-[var(--tv-surface-soft)] hover:text-[var(--tv-accent)]"
                  >
                    Report
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatTile({ label, value, hint }) {
  return (
    <div className="bg-[var(--tv-surface)] p-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--tv-muted)]">
        {label}
      </p>

      <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--tv-text)]">
        {value}
      </p>

      <p className="mt-0.5 text-[10px] text-[var(--tv-muted)]">
        {hint}
      </p>
    </div>
  );
}

export default DashboardOverview;
