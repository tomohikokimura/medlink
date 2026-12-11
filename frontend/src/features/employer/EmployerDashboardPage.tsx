import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  Building2,
  MessageSquare,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";
import { api } from "@/api/client";
import { StatusBadge } from "@/components/StatusBadge";
import { useI18n } from "@/context/I18nContext";
import type { EmployerDashboardData } from "@/types/models";
import { formatShortDate } from "@/utils/format";

export function EmployerDashboardPage() {
  const { locale, t } = useI18n();
  const [data, setData] = useState<EmployerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.employer
      .getDashboard()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [locale]);

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  const kpis = [
    {
      label: t("employerDashboard.kpiPublished"),
      value: `${data.metrics.published_jobs} / ${data.metrics.total_jobs}`,
      icon: Briefcase,
      to: "/employer/jobs",
    },
    {
      label: t("employerDashboard.kpiApplicants"),
      value: `${data.metrics.total_applications} (${t("employerDashboard.kpiNewSuffix", {
        count: data.metrics.new_applications,
      })})`,
      icon: Users,
      to: "/employer/applications",
    },
    {
      label: t("employerDashboard.kpiScouts"),
      value: `${data.metrics.sent_scouts} (${t("employerDashboard.kpiReplySuffix", {
        rate: data.metrics.scout_response_rate,
      })})`,
      icon: Sparkles,
      to: "/employer/scouts",
    },
    {
      label: t("employerDashboard.kpiUnread"),
      value: String(data.metrics.unread_messages),
      icon: MessageSquare,
      to: "/messages",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-emerald-700">
            <Building2 className="h-4 w-4" />
            {data.facility.facility_type_label}
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">{data.facility.name}</h1>
          <p className="text-sm text-slate-500">
            {data.facility.prefecture_label || data.facility.prefecture} {data.facility.city}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/employer/scouts"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-600 bg-white px-4 py-2 text-sm font-bold text-emerald-700 hover:bg-emerald-50"
          >
            <Sparkles className="h-4 w-4" />
            {t("employerDashboard.scoutClinicians")}
          </Link>
          <Link
            to="/employer/jobs"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            {t("employerDashboard.postNewJob")}
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Link
            key={kpi.label}
            to={kpi.to}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-emerald-300 hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold tracking-wide text-slate-500">{kpi.label}</span>
              <kpi.icon className="h-5 w-5 text-emerald-600" />
            </div>
            <div className="mt-3 text-xl font-extrabold text-slate-900">{kpi.value}</div>
          </Link>
        ))}
      </div>

      {/* Recent Applicants */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {t("employerDashboard.recentApplicants")}
          </h2>
          <Link
            to="/employer/applications"
            className="text-sm font-semibold text-emerald-700 hover:underline"
          >
            {t("employerDashboard.manageAllApplicants")}
          </Link>
        </div>

        {data.recent_applications.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">{t("employerDashboard.noApplicants")}</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {data.recent_applications.map((app) => (
              <div
                key={app.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{app.candidate?.full_name}</span>
                    <StatusBadge status={app.status} />
                    {app.source === "scout" && (
                      <span className="rounded bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
                        {t("employerDashboard.scoutBadge")}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-sm text-slate-600">
                    {t("employerDashboard.appliedFor")}
                    <span className="font-medium">{app.job_posting.title}</span> •{" "}
                    {formatShortDate(app.created_at, locale)}
                  </div>
                </div>

                {app.conversation_id && (
                  <Link
                    to={`/messages?conversation=${app.conversation_id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    {t("employerDashboard.message")}
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
