
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { apiFetch } from "../utils/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();

    // Frontend validation
    if (!name || !email || !formData.password || !formData.confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (name.length < 3) {
      setError("Name must contain at least 3 characters.");
      return;
    }

    if (!email.includes("@") || !email.includes(".")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const { ok, data } = await apiFetch(
        "/api/auth/register",
        {
          method: "POST",
          auth: false,
          body: {
            name,
            email,
            password: formData.password,
          },
        }
      );

      if (!ok) {
        setError(data.message || "Registration failed.");
        return;
      }

      // Account created successfully
      navigate("/login", {
        state: {
          message: "Account created successfully. Please login.",
        },
      });
    } catch (error) {
      console.error("Register error:", error);

      setError(
        "Unable to connect to server. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--tv-bg,#f8fafc)] lg:grid lg:grid-cols-2">

      {/* LEFT SECTION */}
      <section className="hidden flex-col justify-between border-r border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface,#ffffff)] px-6 py-10 lg:flex lg:px-10">

        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-700 text-sm font-bold text-white shadow-xs">
            T
          </div>

          <div>
            <h1 className="text-lg font-bold text-slate-900">
              TalentVue
              <span className="text-indigo-700"> AI</span>
            </h1>

            <p className="text-[10px] uppercase tracking-[0.16em] text-slate-500">
              Interview Intelligence
            </p>
          </div>
        </Link>

        <div className="max-w-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
            Start your preparation
          </p>

          <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Build skills that you can actually
            <span className="text-indigo-700"> defend.</span>
          </h2>

          <p className="mt-4 text-sm leading-6 text-slate-600">
            Create your profile and prepare for technical, HR, project-based,
            and adaptive interviews built around your real experience.
          </p>

          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-2.5 text-sm text-slate-700">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--tv-border)] bg-[var(--tv-success-soft)] text-[var(--tv-success)]">
                ✓
              </span>

              Resume-based questions
            </div>

            <div className="flex items-center gap-2.5 text-sm text-slate-700">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--tv-border)] bg-[var(--tv-success-soft)] text-[var(--tv-success)]">
                ✓
              </span>

              Project defence preparation
            </div>

            <div className="flex items-center gap-2.5 text-sm text-slate-700">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--tv-border)] bg-[var(--tv-success-soft)] text-[var(--tv-success)]">
                ✓
              </span>

              Personalised performance feedback
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          Practice • Prove • Improve
        </p>
      </section>

      {/* RIGHT SECTION */}
      <section className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">

        <div className="w-full max-w-md rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface,#ffffff)] p-5 shadow-xs sm:p-6">

          {/* Mobile Logo */}
          <Link
            to="/"
            className="mb-6 flex items-center justify-center gap-2.5 lg:hidden"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-700 text-sm font-bold text-white shadow-xs">
              T
            </div>

            <h1 className="text-lg font-bold text-slate-900">
              TalentVue
              <span className="text-indigo-700"> AI</span>
            </h1>
          </Link>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
              CREATE ACCOUNT
            </p>

            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Start your interview journey
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Create your TalentVue account and start practising smarter.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mt-5 rounded-xl border border-[var(--tv-border)] bg-[var(--tv-danger-soft)] px-4 py-3 text-sm text-[var(--tv-danger)]">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-6 space-y-4"
          >

            {/* Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Full Name
              </label>

              <input
                type="text"
                id="name"
                name="name"
                autoComplete="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface,#ffffff)] px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500/70 focus:ring-4 focus:ring-indigo-500/15"
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Email Address
              </label>

              <input
                type="email"
                id="email"
                name="email"
                autoComplete="username"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface,#ffffff)] px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500/70 focus:ring-4 focus:ring-indigo-500/15"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface,#ffffff)] px-4 py-3 pr-16 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500/70 focus:ring-4 focus:ring-indigo-500/15"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-indigo-700 hover:text-indigo-800"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Confirm Password
              </label>

              <input
                type={showPassword ? "text" : "password"}
                id="confirmPassword"
                name="confirmPassword"
                autoComplete="new-password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Enter password again"
                className="w-full rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface,#ffffff)] px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500/70 focus:ring-4 focus:ring-indigo-500/15"
              />
            </div>

            {/* Terms */}
            <div className="flex items-start gap-2.5">
              <input
                type="checkbox"
                required
                className="mt-0.5 h-4 w-4 accent-indigo-700"
              />

              <p className="text-xs leading-5 text-slate-500">
                I agree to the Terms of Service and Privacy Policy.
              </p>
            </div>
            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-700 px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-indigo-700 hover:text-indigo-800"
            >
              Login
            </Link>
          </p>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="text-sm font-medium text-slate-500 hover:text-indigo-700"
            >
              ← Back to home
            </Link>
          </div>

        </div>
      </section>
    </div>
  );
}

export default Register;
