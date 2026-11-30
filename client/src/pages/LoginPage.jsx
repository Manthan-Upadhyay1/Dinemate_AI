import { Eye, EyeOff, Lock, User } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { cx } from "../utils/helpers";

export default function LoginPage() {
  const { login, loading, authError, setAuthError } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (authError) setAuthError("");
  };

  const validate = () => {
    const errs = {};
    if (!values.username.trim()) errs.username = "Username is required";
    if (!values.password) errs.password = "Password is required";
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    try {
      await login(values.username.trim(), values.password);
      navigate("/profile");
    } catch {
      // authError is set by the context
    }
  };

  return (
    <div className="min-h-screen bg-paper flex flex-col">
      {/* Top bar */}
      <header className="h-16 flex items-center px-6 border-b border-line">
        <Link to="/" className="logo-type text-lg text-paprika tracking-widest">DineMate</Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-semibold text-ink">Welcome back</h1>
            <p className="mt-2 text-sm text-ink-2">Sign in to access your dining profiles</p>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl border border-line bg-card p-6 shadow-[0_1px_2px_rgb(30_14_10/0.05)]"
          >
            {/* Username */}
            <div className="mb-4">
              <label htmlFor="login-username" className="block text-sm font-medium text-ink mb-1.5">
                Username
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3">
                  <User size={16} strokeWidth={1.5} />
                </span>
                <input
                  id="login-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  value={values.username}
                  onChange={handleChange}
                  placeholder="Your username"
                  className={cx(
                    "w-full rounded-xl border bg-raised pl-9 pr-3 py-2.5 text-sm text-ink placeholder-ink-3 outline-none transition-colors focus:border-paprika focus:ring-2 focus:ring-paprika/20",
                    errors.username ? "border-bad" : "border-line",
                  )}
                />
              </div>
              {errors.username && <p className="mt-1 text-xs text-bad">{errors.username}</p>}
            </div>

            {/* Password */}
            <div className="mb-5">
              <label htmlFor="login-password" className="block text-sm font-medium text-ink mb-1.5">
                Password
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3">
                  <Lock size={16} strokeWidth={1.5} />
                </span>
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={values.password}
                  onChange={handleChange}
                  placeholder="Your password"
                  className={cx(
                    "w-full rounded-xl border bg-raised pl-9 pr-10 py-2.5 text-sm text-ink placeholder-ink-3 outline-none transition-colors focus:border-paprika focus:ring-2 focus:ring-paprika/20",
                    errors.password ? "border-bad" : "border-line",
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-3 hover:text-ink transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-bad">{errors.password}</p>}
            </div>

            {/* API error */}
            {authError && (
              <p role="alert" className="mb-4 rounded-xl bg-bad-soft px-3 py-2.5 text-sm text-bad">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-paprika px-4 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-paprika-deep disabled:opacity-60"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-2">
            Don't have an account?{" "}
            <Link to="/signup" className="font-medium text-paprika hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
