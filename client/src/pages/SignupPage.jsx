import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { cx } from "../utils/helpers";

/* ------------------------------------------------------------------ */
/* Field helper – defined OUTSIDE SignupPage so React never unmounts   */
/* it on re-render (a component defined inside another component gets   */
/* a fresh identity every render → input loses focus on every keystroke)*/
/* ------------------------------------------------------------------ */
function Field({ id, name, label, type, icon: Icon, placeholder, autoComplete, showToggle, show, onToggle, value, onChange, error }) {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="block text-sm font-medium text-ink mb-1.5">
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none">
          <Icon size={16} strokeWidth={1.5} />
        </span>
        <input
          id={id}
          name={name}
          type={showToggle ? (show ? "text" : "password") : type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={cx(
            "w-full rounded-xl border bg-raised pl-9 py-2.5 text-sm text-ink placeholder-ink-3 outline-none transition-colors focus:border-paprika focus:ring-2 focus:ring-paprika/20",
            showToggle ? "pr-10" : "pr-3",
            error ? "border-bad" : "border-line",
          )}
        />
        {showToggle && (
          <button
            type="button"
            onClick={onToggle}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-3 hover:text-ink transition-colors"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-bad">{error}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Signup page                                                          */
/* ------------------------------------------------------------------ */
export default function SignupPage() {
  const { register, loading, authError, setAuthError } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({ username: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (authError) setAuthError("");
  };

  const validate = () => {
    const errs = {};
    if (!values.username.trim()) errs.username = "Username is required";
    else if (values.username.trim().length < 3) errs.username = "Username must be at least 3 characters";
    else if (values.username.trim().length > 30) errs.username = "Username must be 30 characters or fewer";

    if (!values.email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errs.email = "Enter a valid email address";

    if (!values.password) errs.password = "Password is required";
    else if (values.password.length < 6) errs.password = "Password must be at least 6 characters";

    if (!values.confirmPassword) errs.confirmPassword = "Please confirm your password";
    else if (values.password !== values.confirmPassword) errs.confirmPassword = "Passwords do not match";

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    try {
      await register(values.username.trim(), values.email.trim(), values.password);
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
            <h1 className="text-3xl font-semibold text-ink">Create account</h1>
            <p className="mt-2 text-sm text-ink-2">Start saving your dining preferences</p>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl border border-line bg-card p-6 shadow-[0_1px_2px_rgb(30_14_10/0.05)]"
          >
            <Field
              id="su-username" name="username" label="Username" type="text" icon={User}
              placeholder="Choose a username" autoComplete="username"
              value={values.username} onChange={handleChange} error={errors.username}
            />
            <Field
              id="su-email" name="email" label="Email address" type="email" icon={Mail}
              placeholder="you@example.com" autoComplete="email"
              value={values.email} onChange={handleChange} error={errors.email}
            />
            <Field
              id="su-password" name="password" label="Password" type="password" icon={Lock}
              placeholder="Min. 6 characters" autoComplete="new-password"
              showToggle show={showPassword} onToggle={() => setShowPassword((v) => !v)}
              value={values.password} onChange={handleChange} error={errors.password}
            />
            <Field
              id="su-confirm" name="confirmPassword" label="Confirm password" type="password" icon={Lock}
              placeholder="Repeat password" autoComplete="new-password"
              showToggle show={showConfirm} onToggle={() => setShowConfirm((v) => !v)}
              value={values.confirmPassword} onChange={handleChange} error={errors.confirmPassword}
            />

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
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-2">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-paprika hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
