function Footer() {
  return (
    <footer className="border-t border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface,#ffffff)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-700 text-sm font-bold text-white shadow-xs">
                T
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                TalentVue
                <span className="text-indigo-700"> AI</span>
              </h2>
            </div>

            <p className="mt-3 max-w-md text-sm leading-6 text-slate-600">
              AI-powered interview preparation that helps students practise,
              explain their projects, defend their skills, and improve their
              interview performance.
            </p>

            <div className="mt-5 flex gap-2">
              <a
                href="#"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--tv-border,#e2e8f0)] text-xs font-semibold text-slate-600 transition hover:border-indigo-200/70 hover:text-indigo-700"
              >
                G
              </a>

              <a
                href="#"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--tv-border,#e2e8f0)] text-xs font-semibold text-slate-600 transition hover:border-indigo-200/70 hover:text-indigo-700"
              >
                in
              </a>

              <a
                href="#"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--tv-border,#e2e8f0)] text-xs font-semibold text-slate-600 transition hover:border-indigo-200/70 hover:text-indigo-700"
              >
                @
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Platform
            </h3>

            <div className="mt-3 flex flex-col gap-2 text-sm text-slate-600">
              <a href="#home" className="transition hover:text-indigo-700">
                Home
              </a>

              <a href="#features" className="transition hover:text-indigo-700">
                Features
              </a>

              <a href="#how-it-works" className="transition hover:text-indigo-700">
                How It Works
              </a>

              <a href="#difference" className="transition hover:text-indigo-700">
                Project Defence
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Resources
            </h3>

            <div className="mt-3 flex flex-col gap-2 text-sm text-slate-600">
              <a href="#start" className="transition hover:text-indigo-700">
                Mock Interview
              </a>

              <a href="#start" className="transition hover:text-indigo-700">
                Resume Analysis
              </a>

              <a href="#start" className="transition hover:text-indigo-700">
                Interview Report
              </a>

              <a href="#start" className="transition hover:text-indigo-700">
                Help
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-[var(--tv-border,#e2e8f0)] pt-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 TalentVue AI. All rights reserved.
          </p>

          <p>
            Practice • Prove • Improve
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
