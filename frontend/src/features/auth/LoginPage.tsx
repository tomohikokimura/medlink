import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Stethoscope, UserCircle } from "lucide-react";
import { ApiError } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { useI18n } from "@/context/I18nContext";

export function LoginPage() {
  const { login } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const demoAccounts = [
    {
      label: t("auth.demos.nurseLabel"),
      role: "seeker" as const,
      email: "nurse@example.com",
      password: "password123",
      note: t("auth.demos.nurseNote"),
    },
    {
      label: t("auth.demos.doctorLabel"),
      role: "seeker" as const,
      email: "doctor@example.com",
      password: "password123",
      note: t("auth.demos.doctorNote"),
    },
    {
      label: t("auth.demos.pharmacistLabel"),
      role: "seeker" as const,
      email: "pharmacist@example.com",
      password: "password123",
      note: t("auth.demos.pharmacistNote"),
    },
    {
      label: t("auth.demos.minatoLabel"),
      role: "employer" as const,
      email: "employer@minato-med.jp",
      password: "password123",
      note: t("auth.demos.minatoNote"),
    },
    {
      label: t("auth.demos.sakuraLabel"),
      role: "employer" as const,
      email: "hr@sakura-pharma.jp",
      password: "password123",
      note: t("auth.demos.sakuraNote"),
    },
  ];

  const performLogin = async (targetEmail: string, targetPassword: string) => {
    setError(null);
    setSubmitting(true);
    try {
      const user = await login(targetEmail, targetPassword);
      navigate(user.role === "employer" ? "/employer/dashboard" : "/jobs");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("auth.signInFailed"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLogin(email, password);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs md:col-span-6">
          <div className="flex items-center gap-2 text-emerald-700">
            <Stethoscope className="h-5 w-5" />
            <span className="text-sm font-bold tracking-wide">{t("auth.signInBadge")}</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">{t("auth.welcomeBack")}</h1>
          <p className="mt-1 text-sm text-slate-600">{t("auth.signInSubtitle")}</p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700">
                {t("auth.email")}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700">
                {t("auth.password")}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting ? t("auth.signingIn") : t("auth.signInButton")}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            {t("auth.newToMedlink")}{" "}
            <Link to="/register" className="font-semibold text-emerald-700 hover:underline">
              {t("auth.createAccountLink")}
            </Link>
          </p>
        </div>

        {/* One-Click Demo Accounts */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6 md:col-span-6">
          <h2 className="text-base font-bold text-slate-900">{t("auth.demoTitle")}</h2>
          <p className="mt-1 text-xs text-slate-600">
            {t("auth.demoDesc")}
            <code className="rounded bg-white px-1.5 py-0.5 font-mono">password123</code>
            {t("auth.demoDescAfter")}
          </p>

          <div className="mt-4 space-y-2.5">
            {demoAccounts.map((acct) => (
              <button
                key={acct.email}
                type="button"
                disabled={submitting}
                onClick={() => performLogin(acct.email, acct.password)}
                className="flex w-full items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-emerald-400 hover:shadow-xs"
              >
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    acct.role === "employer"
                      ? "bg-slate-900 text-white"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {acct.role === "employer" ? (
                    <Building2 className="h-4 w-4" />
                  ) : (
                    <UserCircle className="h-4 w-4" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-slate-900">
                      {acct.label}
                    </span>
                    <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                      {acct.role === "employer" ? t("auth.roleEmployerTag") : t("auth.roleSeekerTag")}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">{acct.note}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
