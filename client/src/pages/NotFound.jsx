import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--tv-bg,#f8fafc)] px-4">
      <div className="w-full max-w-md rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface,#ffffff)] p-8 text-center shadow-xs">
        <h1 className="text-6xl font-bold tracking-tight text-indigo-700">
          404
        </h1>

        <p className="mt-2 text-lg text-slate-600">
          Page not found
        </p>

        <Link
          to="/"
          className="mt-5 inline-flex items-center justify-center rounded-xl bg-indigo-700 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-800"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
