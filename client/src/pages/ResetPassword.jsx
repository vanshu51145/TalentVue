import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

import { apiFetch } from "../utils/api";

function ResetPassword() {
  const location = useLocation();
  const [email, setEmail] = useState(() => {
    const fromState = location.state?.email;
    if (typeof fromState === "string" && fromState.trim()) return fromState.trim().toLowerCase();
    if (typeof window !== "undefined") {
      return (localStorage.getItem("talentVueRememberedEmail") || "").toLowerCase();
    }
    return "";
  });
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email.trim() || !email.includes("@")) {
      setError("Enter your email address.");
      return;
    }
    if (!otp.trim()) {
      setError("Enter the OTP sent to your email.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const { ok, data } = await apiFetch("/api/auth/reset-password", {
        method: "POST",
        auth: false,
        body: { email: email.trim().toLowerCase(), otp: otp.trim(), password },
      });
      if (!ok) {
        setError(data?.message || "Could not reset password.");
        return;
      }
      setMessage(data?.message || "Password updated. You can now login.");
    } catch {
      setError("Unable to connect to server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--tv-bg,#f8fafc)] px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface,#ffffff)] p-6 shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
          Reset password
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Set a new password</h1>
        <p className="mt-2 text-sm text-slate-600">
          Enter your email, the OTP you received, and a new password. OTP expires in 10 minutes.
        </p>

        {message && (
          <div className="mt-4 rounded-xl border border-[var(--tv-border)] bg-[var(--tv-success-soft)] px-4 py-3 text-sm text-[var(--tv-success)]">
            {message}
          </div>
        )}
        {error && (
          <div className="mt-4 rounded-xl border border-[var(--tv-border)] bg-[var(--tv-danger-soft)] px-4 py-3 text-sm text-[var(--tv-danger)]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reset-email" className="mb-1.5 block text-sm font-medium text-slate-700">
              Email address
            </label>
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface,#ffffff)] px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500/70 focus:ring-4 focus:ring-indigo-500/15"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="reset-otp" className="mb-1.5 block text-sm font-medium text-slate-700">
              OTP
            </label>
            <input
              id="reset-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={4}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))}
              className="w-full rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface,#ffffff)] px-4 py-3 text-sm tracking-[0.3em] text-slate-900 outline-none focus:border-indigo-500/70 focus:ring-4 focus:ring-indigo-500/15"
              placeholder="4-digit code"
            />
          </div>
          <div>
            <label htmlFor="new-password" className="mb-1.5 block text-sm font-medium text-slate-700">
              New password
            </label>
            <div className="relative">
              <input
                id="new-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface,#ffffff)] px-4 py-3 pr-16 text-sm text-slate-900 outline-none focus:border-indigo-500/70 focus:ring-4 focus:ring-indigo-500/15"
                placeholder="At least 6 characters"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-indigo-700 hover:text-indigo-800"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="confirm-new-password" className="mb-1.5 block text-sm font-medium text-slate-700">
              Confirm new password
            </label>
            <input
              id="confirm-new-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface,#ffffff)] px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500/70 focus:ring-4 focus:ring-indigo-500/15"
              placeholder="Repeat password"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-700 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-70"
          >
            {loading ? "Updating..." : "Update password"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          <Link to="/login" className="font-semibold text-indigo-700 hover:text-indigo-800">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default ResetPassword;
