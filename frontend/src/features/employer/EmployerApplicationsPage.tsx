import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Award, MessageSquare, Sparkles } from "lucide-react";
import { api } from "@/api/client";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useI18n } from "@/context/I18nContext";
import type { JobApplication } from "@/types/models";
import { formatShortDate } from "@/utils/format";

export function EmployerApplicationsPage() {
  const { meta } = useAuth();
  const { locale, t, statusLabel } = useI18n();
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.employer
      .listApplications({ status: statusFilter })
      .then((res) => setApplications(res.applications))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [statusFilter, locale]);

  const handleStatusChange = async (id: number, status: string) => {
    const res = await api.employer.updateApplicationStatus(id, status);
    setApplications((prev) => prev.map((a) => (a.id === id ? res.application : a)));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t("employerApps.title")}</h1>
          <p className="mt-1 text-sm text-slate-600">{t("employerApps.subtitle")}</p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium"
        >
          <option value="">{t("employerApps.allStatuses")}</option>
          {meta?.application_statuses.map((st) => (
            <option key={st} value={st}>
              {statusLabel(st)}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="mt-6 h-56 animate-pulse rounded-2xl bg-slate-200" />
      ) : applications.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          {t("employerApps.empty")}
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900">{app.candidate?.full_name}</h2>
                    <StatusBadge status={app.status} />
                    {app.source === "scout" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                        <Sparkles className="h-3 w-3" /> {t("employerApps.scouted")}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-sm text-slate-600">
                    {app.candidate?.profile.headline || t("nav.seekerRole")} •{" "}
                    {t("employerApps.yrsExp", {
                      years: app.candidate?.profile.years_experience ?? 0,
                    })}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {t("employerApps.roleLabel")}
                    <strong className="text-slate-700">{app.job_posting.title}</strong> •{" "}
                    {t("employerApps.appliedLabel", {
                      date: formatShortDate(app.created_at, locale),
                    })}
                    {app.desired_start_date
                      ? ` • ${t("employerApps.startLabel", { start: app.desired_start_date })}`
                      : ""}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={app.status}
                    onChange={(e) => handleStatusChange(app.id, e.target.value)}
                    aria-label={t("employerApps.statusAria")}
                    className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800"
                  >
                    {meta?.application_statuses.map((st) => (
                      <option key={st} value={st}>
                        {statusLabel(st)}
                      </option>
                    ))}
                  </select>

                  {app.conversation_id && (
                    <Link
                      to={`/messages?conversation=${app.conversation_id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      {t("employerApps.chat")}
                    </Link>
                  )}
                </div>
              </div>

              {app.candidate?.profile.licenses && app.candidate.profile.licenses.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {app.candidate.profile.licenses.map((lic, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
                    >
                      <Award className="h-3 w-3" />
                      {lic.name} ({lic.year})
                    </span>
                  ))}
                </div>
              )}

              {app.cover_message && (
                <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                  「{app.cover_message}」
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
