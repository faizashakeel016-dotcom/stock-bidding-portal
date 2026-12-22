import { useEffect, useState } from "react";
import { Eye, EyeOff, UserPlus } from "lucide-react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const emptyForm = { name: "", email: "", password: "", role: "bidder" };

export default function CreateUserPanel({ onLoadUsers, onCreateUser }) {
  const [form, setForm] = useState(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [message, setMessage] = useState({ type: "", text: "" });
  const [isSaving, setIsSaving] = useState(false);
  const [users, setUsers] = useState([]);
  const [listError, setListError] = useState("");
  const [isLoadingUsers, setIsLoadingUsers] = useState(Boolean(onLoadUsers));

  useEffect(() => {
    if (!onLoadUsers) return;
    onLoadUsers().then((result) => {
      if (result.error) setListError(result.error);
      else setUsers(result.users);
      setIsLoadingUsers(false);
    });
  }, [onLoadUsers]);

  const updateField = (field, value) => {
    setForm({ ...form, [field]: value });
    setFieldErrors({ ...fieldErrors, [field]: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving || !onCreateUser) return;

    const errors = {};
    if (!form.name.trim()) errors.name = "Enter the full name or company name.";
    if (!EMAIL_PATTERN.test(form.email.trim())) errors.email = "Enter a valid email address.";
    if (form.password.length < 6) errors.password = "Password must be at least 6 characters.";
    setFieldErrors(errors);
    setMessage({ type: "", text: "" });
    if (Object.keys(errors).length > 0) return;

    setIsSaving(true);
    const result = await onCreateUser({
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      role: form.role,
    });
    setIsSaving(false);

    if (result.error) {
      setMessage({ type: "error", text: result.error });
      return;
    }

    setUsers([result.user, ...users]);
    setForm(emptyForm);
    setMessage({
      type: "success",
      text: `${result.user.role === "admin" ? "Admin" : "Bidder"} account created for ${result.user.email}. Share the password with them directly.`,
    });
  };

  const inputClass = (hasError) =>
    `w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-emerald-600 ${
      hasError ? "border-red-400" : "border-neutral-300"
    }`;

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-xl border border-neutral-200 bg-white p-5">
        <div className="flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-emerald-700" />
          <h2 className="text-base font-semibold text-neutral-900">Create User</h2>
        </div>
        <p className="text-sm text-neutral-600">
          Public sign-up is turned off. Only admins can create bidder or admin accounts.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="new-user-name" className="mb-1 block text-xs font-medium text-neutral-700">
              Full Name / Company Name
            </label>
            <input
              id="new-user-name"
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              className={inputClass(fieldErrors.name)}
            />
            {fieldErrors.name && <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>}
          </div>

          <div>
            <label htmlFor="new-user-email" className="mb-1 block text-xs font-medium text-neutral-700">
              Email
            </label>
            <input
              id="new-user-email"
              type="email"
              autoComplete="off"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              className={inputClass(fieldErrors.email)}
            />
            {fieldErrors.email && <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>}
          </div>

          <div>
            <label htmlFor="new-user-password" className="mb-1 block text-xs font-medium text-neutral-700">
              Password
            </label>
            <div className="relative">
              <input
                id="new-user-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => updateField("password", e.target.value)}
                className={inputClass(fieldErrors.password) + " pr-10"}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-neutral-500 hover:text-neutral-800"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.password && <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>}
          </div>

          <div>
            <label htmlFor="new-user-role" className="mb-1 block text-xs font-medium text-neutral-700">
              Role
            </label>
            <select
              id="new-user-role"
              value={form.role}
              onChange={(e) => updateField("role", e.target.value)}
              className={inputClass(false)}
            >
              <option value="bidder">Bidder</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>

        {message.text && (
          <p
            role={message.type === "error" ? "alert" : "status"}
            className={`rounded-lg px-3 py-2 text-sm ${
              message.type === "error" ? "border border-red-200 bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-900"
            }`}
          >
            {message.text}
          </p>
        )}

        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:bg-emerald-400"
        >
          {isSaving ? "Creating..." : "Create User"}
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
        <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
          <thead className="bg-neutral-50 text-xs font-semibold uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {isLoadingUsers && (
              <tr>
                <td colSpan="3" className="px-4 py-6 text-center text-neutral-500">
                  Loading users...
                </td>
              </tr>
            )}
            {!isLoadingUsers && listError && (
              <tr>
                <td colSpan="3" className="px-4 py-6 text-center text-red-600">
                  Could not load users: {listError}
                </td>
              </tr>
            )}
            {!isLoadingUsers && !listError && users.length === 0 && (
              <tr>
                <td colSpan="3" className="px-4 py-6 text-center text-neutral-500">
                  No users yet.
                </td>
              </tr>
            )}
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-medium text-neutral-900">{u.name}</td>
                <td className="px-4 py-3 text-neutral-700">{u.email}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                      u.role === "admin" ? "bg-neutral-900 text-white" : "bg-emerald-50 text-emerald-800"
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
