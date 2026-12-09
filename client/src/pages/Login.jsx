import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { apiFetch } from "../utils/api";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const rememberedEmail =
    typeof window !== "undefined"
      ? localStorage.getItem("talentVueRememberedEmail") || ""
      : "";

  const [formData, setFormData] = useState({
    email: rememberedEmail,
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(Boolean(rememberedEmail));

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);

  const successMessage = location.state?.message || "";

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

    const email = formData.email.trim().toLowerCase();

    if (!email || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const { ok, data } = await apiFetch(
        "/api/auth/login",
        {
          method: "POST",
          auth: false,
          body: {
            email,
            password: formData.password,
          },
        }
      );

      if (!ok) {
        setError(data.message || "Invalid email or password.");
        return;
      }

      // Save JWT token
      localStorage.setItem(
        "talentVueToken",
        data.token
      );

      // Save logged-in user
      localStorage.setItem(
        "talentVueCurrentUser",
        JSON.stringify(data.user)
      );

      if (rememberMe) {
        localStorage.setItem("talentVueRememberedEmail", email);
      } else {
        localStorage.removeItem("talentVueRememberedEmail");
      }

      // Redirect to Dashboard
      navigate("/dashboard");
    } catch {
      setError(
        "Unable to connect to server. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--tv-bg,#f8fafc)] lg:grid lg:grid-cols-2">

      {/* LEFT */}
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
            Welcome back
          </p>

          <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Your next interview can be
            <span className="text-indigo-700"> better than your last.</span>
          </h2>

          <p className="mt-4 text-sm leading-6 text-slate-600">
            Continue practising technical questions, defending your projects,
            and improving your interview performance.
          </p>

          {/* Mini Card */}
          <div className="mt-6 rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface-soft,#f8fafc)] p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Interview Tip
            </p>

            <p className="mt-2 text-sm leading-6 text-slate-700">
              Don't only explain what you built. Be prepared to explain why
              you selected each technology and what you would improve.
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          Practice • Prove • Improve
        </p>
      </section>

      {/* RIGHT */}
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
              WELCOME BACK
            </p>

            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Login to your account
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Continue your interview preparation.
            </p>
          </div>

          {/* Success */}
          {successMessage && (
            <div className="mt-5 rounded-xl border border-[var(--tv-border)] bg-[var(--tv-success-soft)] px-4 py-3 text-sm text-[var(--tv-success)]">
              {successMessage}
            </div>
          )}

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
                autoComplete="email"
                list="talentvue-known-emails"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface,#ffffff)] px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500/70 focus:ring-4 focus:ring-indigo-500/15"
              />
              <datalist id="talentvue-known-emails">
                {rememberedEmail ? <option value={rememberedEmail} /> : null}
              </datalist>
            </div>

            {/* Password */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-slate-700"
                >
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-indigo-700 hover:text-indigo-800"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface,#ffffff)] px-4 py-3 pr-16 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500/70 focus:ring-4 focus:ring-indigo-500/15"
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-indigo-700 hover:text-indigo-800"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Remember */}
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 accent-indigo-700"
              />

              Remember me
            </label>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-700 px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-indigo-700 hover:text-indigo-800"
            >
              Create Account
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

export default Login;
