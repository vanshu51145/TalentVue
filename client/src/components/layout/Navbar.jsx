import { useState } from "react";
import { Link } from "react-router-dom";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface,#ffffff)] shadow-xs">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-700 text-sm font-bold text-white shadow-xs">
            T
          </div>

          <div>
            <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
              TalentVue
              <span className="text-indigo-700"> AI</span>
            </h1>

            <p className="hidden text-[10px] uppercase tracking-[0.16em] text-slate-500 sm:block">
              Interview Intelligence
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 lg:flex">
          <Link
            to="/"
            className="rounded-lg px-2 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-indigo-700"
          >
            Home
          </Link>

          <a
            href="/#how-it-works"
            className="rounded-lg px-2 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-indigo-700"
          >
            How It Works
          </a>

          <a
            href="/#features"
            className="rounded-lg px-2 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-indigo-700"
          >
            Features
          </a>

          <a
            href="/#difference"
            className="rounded-lg px-2 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-indigo-700"
          >
            Why TalentVue
          </a>
        </nav>

        {/* Desktop Buttons */}
        <div className="hidden items-center gap-2 lg:flex">
          <Link
            to="/login"
            className="rounded-xl border border-[var(--tv-border,#e2e8f0)] px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-indigo-700"
          >
            Login
          </Link>

          <Link
            to="/register"
            className="rounded-xl bg-indigo-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-800"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface,#ffffff)] shadow-xs transition hover:bg-slate-50 lg:hidden"
        >
          <span
            className={`h-0.5 w-5 bg-slate-700 transition ${
              menuOpen ? "translate-y-2 rotate-45" : ""
            }`}
          ></span>

          <span
            className={`h-0.5 w-5 bg-slate-700 transition ${
              menuOpen ? "opacity-0" : ""
            }`}
          ></span>

          <span
            className={`h-0.5 w-5 bg-slate-700 transition ${
              menuOpen ? "-translate-y-2 -rotate-45" : ""
            }`}
          ></span>
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="border-t border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface,#ffffff)] px-4 py-4 shadow-xs lg:hidden">
          <div className="flex flex-col gap-1.5">

            <Link
              to="/"
              onClick={closeMenu}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-indigo-50/70 hover:text-indigo-700"
            >
              Home
            </Link>

            <a
              href="/#how-it-works"
              onClick={closeMenu}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-indigo-50/70 hover:text-indigo-700"
            >
              How It Works
            </a>

            <a
              href="/#features"
              onClick={closeMenu}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-indigo-50/70 hover:text-indigo-700"
            >
              Features
            </a>

            <a
              href="/#difference"
              onClick={closeMenu}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-indigo-50/70 hover:text-indigo-700"
            >
              Why TalentVue
            </a>

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[var(--tv-border,#e2e8f0)] pt-3">

              <Link
                to="/login"
                onClick={closeMenu}
                className="rounded-xl border border-[var(--tv-border,#e2e8f0)] px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Login
              </Link>

              <Link
                to="/register"
                onClick={closeMenu}
                className="rounded-xl bg-indigo-700 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-800"
              >
                Get Started
              </Link>

            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
