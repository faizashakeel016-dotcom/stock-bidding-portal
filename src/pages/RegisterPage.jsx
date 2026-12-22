import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, UserPlus } from "lucide-react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage({ onRegister }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const updateField = (field, value) => {
    setForm({ ...form, [field]: value });
    setFieldErrors({ ...fieldErrors, [field]: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const errors = {};
    if (!form.name.trim()) errors.name = "Enter your full name or company name.";
    if (!EMAIL_PATTERN.test(form.email.trim())) errors.email = "Enter a valid email address.";
    if (form.password.length < 6) errors.password = "Password must be at least 6 characters.";
    if (form.confirmPassword !== form.password) errors.confirmPassword = "Passwords do not match.";
    setFieldErrors(errors);
    setServerError("");
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    const result = await onRegister({ name: form.name.trim(), email: form.email.trim(), password: form.password });
    setIsSubmitting(false);

    if (result.error) {
      setServerError(result.error);
      return;
    }

    const from = location.state?.from;
    navigate(from && from !== "/register" ? from : "/listings", { replace: true });
  };

  const inputClass = (hasError) =>
    `mt-1 w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 ${
      hasError ? "border-red-400" : "border-neutral-300"
    }`;

  const fields = [
    { key: "name", label: "Full Name / Company Name", type: "text", autoComplete: "organization" },
    { key: "email", label: "Email", type: "email", autoComplete: "email" },
    { key: "password", label: "Password", type: "password", autoComplete: "new-password" },
    { key: "confirmPassword", label: "Confirm Password", type: "password", autoComplete: "new-password" },
  ];

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center bg-neutral-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700 text-white">
          <UserPlus className="h-5 w-5" />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-neutral-900">Create your buyer account</h1>
        <p className="mt-1 text-sm text-neutral-600">Register to bid on wholesale stock lots in USD ($).</p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {fields.map((field) => {
            const isPassword = field.type === "password";
            return (
              <div key={field.key}>
                <label htmlFor={`register-${field.key}`} className="text-sm font-medium text-neutral-800">
                  {field.label}
                </label>
                <div className="relative">
                  <input
                    id={`register-${field.key}`}
                    type={isPassword && !showPassword ? "password" : isPassword ? "text" : field.type}
                    autoComplete={field.autoComplete}
                    value={form[field.key]}
                    onChange={(e) => updateField(field.key, e.target.value)}
                    aria-invalid={Boolean(fieldErrors[field.key])}
                    className={inputClass(fieldErrors[field.key]) + (field.key === "password" ? " pr-11" : "")}
                  />
                  {field.key === "password" && (
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute inset-y-0 right-0 mt-1 flex w-11 items-center justify-center text-neutral-500 hover:text-neutral-800"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  )}
                </div>
                {fieldErrors[field.key] && <p className="mt-1 text-xs text-red-600">{fieldErrors[field.key]}</p>}
              </div>
            );
          })}

          {serverError && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {serverError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-emerald-400"
          >
            {isSubmitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-600">
          Already have an account?{" "}
          <Link to="/login" state={location.state} className="font-semibold text-emerald-700 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
