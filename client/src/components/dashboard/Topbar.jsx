import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Bell,
  Menu,
  Moon,
  Settings as SettingsIcon,
  Sun,
} from "lucide-react";

import { playNotificationSound } from "../../utils/appSettings";
import { useDisplaySettings } from "../../utils/displaySettings";
import {
  calculateInterviewScore,
  clearScheduledInterview,
  getDashboardStats,
  getInterviewSnapshot,
  getLatestCompletedInterview,
  getScheduledInterview,
  getStorageKeys,
} from "../../utils/storage";

const NOTIFICATION_TONES = {
  indigo: "bg-indigo-50 text-indigo-600",
  emerald: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  red: "bg-red-50 text-red-500",
};

const formatScheduleTime = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "soon";
  }

  return date.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const buildNotifications = ({
  stats,
  snapshot,
  scheduled,
  latestReport,
}) => {
  const items = [];

  if (snapshot?.status === "in_progress") {
    const questionNumber =
      Number(snapshot.currentQuestionIndex || 0) + 1;

    items.push({
      id: `unfinished-${snapshot.sessionId || snapshot.updatedAt || "interview"}`,
      symbol: "I",
      tone: "red",
      title: "Resume your interview",
      body: `You left question ${questionNumber} unfinished. Continue from where you stopped.`,
      page: "Interview Room",
    });
  }

  if (scheduled?.scheduledAt) {
    const due =
      new Date(scheduled.scheduledAt).getTime() <=
      Date.now();

    items.push({
      id: `scheduled-${scheduled.scheduledAt}`,
      symbol: "S",
      tone: due ? "red" : "amber",
      title: due
        ? "Scheduled interview is due"
        : "Interview scheduled",
      body: due
        ? `Your interview was scheduled for ${formatScheduleTime(scheduled.scheduledAt)}. Start it now.`
        : `Your interview is scheduled for ${formatScheduleTime(scheduled.scheduledAt)}.`,
      page: "Device Check",
      action: "start-scheduled",
      setup: scheduled,
    });
  }

  if (latestReport) {
    const reportId =
      latestReport._id ||
      latestReport.completedAt ||
      latestReport.createdAt ||
      "latest-report";

    const score =
      calculateInterviewScore(latestReport);

    items.push({
      id: `report-${reportId}`,
      symbol: "%",
      tone: score < 60 ? "red" : "emerald",
      title: "Your interview report is ready",
      body:
        score > 0
          ? `Your score was ${score}. Open the report to see strengths and next steps.`
          : "Open the report to see strengths and next steps.",
      page: "Reports",
    });
  }

  if (!stats.resumeUploaded) {
    items.push({
      id: "resume-upload",
      symbol: "R",
      tone: "indigo",
      title: "Upload your resume",
      body: "Add a resume so interviews can use your real skills and experience.",
      page: "Resume",
    });
  }

  if (
    stats.resumeUploaded &&
    !stats.resumeAnalyzed
  ) {
    items.push({
      id: "resume-analysis",
      symbol: "A",
      tone: "amber",
      title: "Resume review pending",
      body: "Your uploaded resume is waiting for an AI review.",
      page: "Resume",
    });
  }

  if (stats.projectCount === 0) {
    items.push({
      id: "project-evidence",
      symbol: "P",
      tone: "indigo",
      title: "Add project evidence",
      body: "Project details help the interviewer ask deeper questions.",
      page: "Projects",
    });
  }

  if (!stats.firstInterviewDone) {
    items.push({
      id: "first-interview",
      symbol: "I",
      tone: "emerald",
      title: "Start your first interview",
      body: "Practice with questions matched to your target role.",
      page: "Start Interview",
    });
  }

  if (!items.length) {
    items.push({
      id: "ready",
      symbol: "✓",
      tone: "emerald",
      title: "You are ready to practice",
      body: "Your profile and evidence are complete. Start an interview whenever you want.",
      page: "Start Interview",
    });
  }

  return items;
};

function Topbar({
  setSidebarOpen,
  setActivePage,
  user,
}) {
  const firstLetter =
    user?.name?.charAt(0)?.toUpperCase() || "U";

  const { resolvedTheme, setThemeMode } =
    useDisplaySettings();

  const dueSoundRef = useRef(null);

  const [notificationsOpen, setNotificationsOpen] =
    useState(false);

  const [readIds, setReadIds] = useState([]);

  const [, setRefreshTick] = useState(0);

  const userId = user?.id;

  const stats = getDashboardStats(userId);

  const snapshot =
    getInterviewSnapshot(userId);

  const scheduled =
    getScheduledInterview(userId);

  const latestReport =
    getLatestCompletedInterview(userId);

  const notifications =
    buildNotifications({
      stats,
      snapshot,
      scheduled,
      latestReport,
    });

  const unreadCount =
    notifications.filter(
      (item) => !readIds.includes(item.id)
    ).length;

  useEffect(() => {
    if (!scheduled?.scheduledAt) {
      return;
    }

    const due =
      new Date(
        scheduled.scheduledAt
      ).getTime() <= Date.now();

    if (
      due &&
      dueSoundRef.current !==
        scheduled.scheduledAt
    ) {
      dueSoundRef.current =
        scheduled.scheduledAt;
      playNotificationSound();
    }
  }, [scheduled?.scheduledAt]);

  useEffect(() => {
    const refresh = () =>
      setRefreshTick(
        (current) => current + 1
      );

    const interval = window.setInterval(
      refresh,
      30000
    );

    window.addEventListener("focus", refresh);
    window.addEventListener(
      "talentvue:notifications",
      refresh
    );

    return () => {
      window.clearInterval(interval);
      window.removeEventListener(
        "focus",
        refresh
      );
      window.removeEventListener(
        "talentvue:notifications",
        refresh
      );
    };
  }, []);

  useEffect(() => {
    if (!userId) {
      setReadIds([]);
      return;
    }

    try {
      const keys = getStorageKeys(userId);

      const saved = JSON.parse(
        localStorage.getItem(
          keys.notificationsRead
        ) || "[]"
      );

      setReadIds(
        Array.isArray(saved) ? saved : []
      );
    } catch {
      setReadIds([]);
    }
  }, [userId]);

  const markAllRead = () => {
    if (!userId) {
      return;
    }

    const ids = notifications.map(
      (item) => item.id
    );

    setReadIds(ids);

    try {
      const keys = getStorageKeys(userId);

      localStorage.setItem(
        keys.notificationsRead,
        JSON.stringify(ids)
      );
    } catch {
      return;
    }
  };

  const toggleNotifications = () => {
    if (!notificationsOpen) {
      markAllRead();
    }

    setNotificationsOpen(
      (open) => !open
    );
  };

  const openNotification = (item) => {
    if (item.action === "start-scheduled") {
      try {
        const keys = getStorageKeys(userId);

        localStorage.setItem(
          keys.pendingInterview,
          JSON.stringify({
            ...item.setup,
            status: "ready",
            sessionId: Date.now(),
          })
        );

        clearScheduledInterview(userId);
      } catch {
        return;
      }
    }

    setActivePage?.(item.page);
    setNotificationsOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--tv-border)] bg-[var(--tv-surface)] px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={() =>
            setSidebarOpen(true)
          }
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--tv-border)] text-slate-600 lg:hidden"
        >
          <Menu size={18} />
        </button>

        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-600">
          {firstLetter}
        </span>

        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.14em] text-slate-500">
            Welcome back
          </p>

          <h2 className="max-w-[180px] truncate text-sm font-bold text-slate-900 sm:max-w-none">
            {user?.name || "User"}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={
            resolvedTheme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          title={
            resolvedTheme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          onClick={() =>
            setThemeMode(
              resolvedTheme === "dark"
                ? "light"
                : "dark"
            )
          }
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--tv-border)] text-slate-600 transition hover:text-indigo-600"
        >
          {resolvedTheme === "dark" ? (
            <Moon size={17} />
          ) : (
            <Sun size={17} />
          )}
        </button>

        <button
          type="button"
          aria-label="Settings"
          title="Settings"
          onClick={() =>
            setActivePage("Settings")
          }
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--tv-border)] text-slate-600 transition hover:text-indigo-600"
        >
          <SettingsIcon size={17} />
        </button>

        {/* Notification */}
        <div
          className="relative"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setNotificationsOpen(false);
            }
          }}
          onBlur={(event) => {
            if (
              !event.currentTarget.contains(
                event.relatedTarget
              )
            ) {
              setNotificationsOpen(false);
            }
          }}
        >
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={notificationsOpen}
            aria-label={`Notifications, ${unreadCount} unread`}
            onClick={toggleNotifications}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--tv-border)] text-slate-600 transition hover:text-indigo-600"
          >
            <Bell size={17} />

            {unreadCount > 0 && (
              <span
                aria-live="polite"
                className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white"
              >
                {unreadCount > 9
                  ? "9+"
                  : unreadCount}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div
              role="dialog"
              aria-label="Notifications"
              onMouseDown={(event) =>
                event.preventDefault()
              }
              className="absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface)] shadow-lg"
            >
              <div className="border-b border-[var(--tv-border)] px-4 py-3">
                <p className="text-sm font-bold text-slate-900">
                  Notifications
                </p>

                <p className="mt-0.5 text-[11px] text-slate-500">
                  Based on your saved progress
                </p>
              </div>

              <div className="max-h-96 overflow-y-auto">
                {notifications.map(
                  (item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        openNotification(item)
                      }
                      className="flex w-full gap-3 border-b border-slate-100 px-4 py-3 text-left transition hover:bg-indigo-50"
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${NOTIFICATION_TONES[item.tone]}`}
                      >
                        {item.symbol}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-xs font-semibold text-slate-800">
                            {item.title}
                          </span>

                          {!readIds.includes(
                            item.id
                          ) && (
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500"></span>
                          )}
                        </span>

                        <span className="mt-1 block text-[11px] leading-5 text-slate-500">
                          {item.body}
                        </span>

                        <span className="mt-1 block text-[10px] font-semibold uppercase tracking-wider text-indigo-600">
                          Open {item.page} →
                        </span>
                      </span>
                    </button>
                  )
                )}
              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}

export default Topbar;
