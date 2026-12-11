import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, MessageSquare, Sparkles } from "lucide-react";
import { api } from "@/api/client";
import { StatusBadge } from "@/components/StatusBadge";
import { useI18n } from "@/context/I18nContext";
import type { JobApplication } from "@/types/models";
import { formatSalaryRange, formatShortDate } from "@/utils/format";

export function SeekerApplicationsPage() {
  const { locale, t } = useI18n();
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.seeker
      .listApplications()
      .then((res) => setApplications(res.applications))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [locale]);

  const handleWithdraw = async (id: number) => {
    const res = await api.seeker.withdrawApplication(id);
    setApplications((prev) => prev.map((a) => (a.id === id ? res.application : a)));
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-extrabold text-slate-900">{t("seekerApps.title")}</h1>
      <p className="mt-1 text-sm text-slate-600">{t("seekerApps.subtitle")}</p>

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-2xl bg-slate-200" />
      ) : applications.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Briefcase className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 text-base font-semibold text-slate-800">
            {t("seekerApps.emptyTitle")}
          </p>
          <Link
            to="/jobs"
            className="mt-4 inline-block rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            {t("seekerApps.exploreJobs")}
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={app.status} />
                  {app.source === "scout" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                      <Sparkles className="h-3 w-3" /> {t("seekerApps.viaScout")}
                    </span>
                  )}
                  <span className="text-xs text-slate-400">
                    {t("seekerApps.appliedDate", { date: formatShortDate(app.created_at, locale) })}
                  </span>
                </div>

                <Link
                  to={`/jobs/${app.job_posting.id}`}
                  className="mt-2 block text-lg font-bold text-slate-900 hover:text-emerald-700"
                >
                  {app.job_posting.title}
                </Link>
                <div className="mt-1 text-sm text-slate-600">
                  {app.job_posting.facility_name} •{" "}
                  {app.job_posting.prefecture_label || app.job_posting.prefecture}{" "}
                  {app.job_posting.city} •{" "}
                  <span className="font-semibold text-emerald-700">
                    {formatSalaryRange(
                      app.job_posting.salary_min,
                      app.job_posting.salary_max,
                      locale
                    )}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {app.conversation_id && (
                  <Link
                    to={`/messages?conversation=${app.conversation_id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    <MessageSquare className="h-4 w-4" />
                    {t("seekerApps.messageFacility")}
                  </Link>
                )}
                {!["withdrawn", "rejected", "hired"].includes(app.status) && (
                  <button
                    type="button"
                    onClick={() => handleWithdraw(app.id)}
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    {t("seekerApps.withdraw")}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
