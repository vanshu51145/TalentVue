import {
  CalendarDays,
  ChartNoAxesCombined,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  PlayCircle,
  Settings as SettingsIcon,
  Video,
  X,
} from "lucide-react";

function Sidebar({
  sidebarOpen,
  setSidebarOpen,
  activePage,
  setActivePage,
  user,
  handleLogout,
}) {
  const menuItems = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Resume", icon: FileText },
    { name: "Projects", icon: FolderKanban },
    { name: "Interviews", icon: Video },
    { name: "Reports", icon: ChartNoAxesCombined },
    { name: "Schedule", icon: CalendarDays },
  ];

  const handleMenuClick = (name) => {
    setActivePage(name);
    setSidebarOpen(false);
  };

  const firstLetter =
    user?.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <>
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        ></button>
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-[256px] flex-col border-r border-[var(--tv-border)] bg-[var(--tv-surface)] transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--tv-border)] px-5">
          <button
            type="button"
            onClick={() => handleMenuClick("Overview")}
            className="flex items-center gap-3 text-left"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
              T
            </span>

            <span>
              <span className="block text-base font-bold text-slate-900">
                TalentVue
                <span className="text-indigo-600"> AI</span>
              </span>

              <span className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Interview Intelligence
              </span>
            </span>
          </button>

          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--tv-border)] text-slate-500 lg:hidden"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
            Main Menu
          </p>

          <nav className="space-y-1">
            {menuItems.map((item) => {
              const isActive =
                activePage === item.name;

              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() =>
                    handleMenuClick(item.name)
                  }
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
                    isActive
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-indigo-700"
                  }`}
                >
                  <item.icon size={18} />

                  {item.name}
                </button>
              );
            })}
          </nav>

          <p className="mb-2 mt-7 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
            Practice
          </p>

          <button
            type="button"
            onClick={() =>
              handleMenuClick("Start Interview")
            }
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
              activePage === "Start Interview"
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-50 hover:text-indigo-700"
            }`}
          >
            <PlayCircle size={18} />

            Start Interview
          </button>

          <button
            type="button"
            onClick={() =>
              handleMenuClick("Settings")
            }
            className={`mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
              activePage === "Settings"
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-50 hover:text-indigo-700"
            }`}
          >
            <SettingsIcon size={18} />

            Settings
          </button>
        </div>

        <div className="border-t border-[var(--tv-border)] p-3">
          <div className="rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface-soft)] p-3">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
                {firstLetter}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-slate-900">
                  {user?.name || "User"}
                </span>

                <span className="block truncate text-xs text-slate-500">
                  {user?.email}
                </span>
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--tv-border)] px-3 py-2 text-xs font-semibold text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            >
              <LogOut size={14} />

              Logout
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
