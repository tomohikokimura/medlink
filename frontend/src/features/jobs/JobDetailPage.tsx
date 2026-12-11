import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Send,
  Sparkles,
  Train,
  Users,
} from "lucide-react";
import { api, ApiError } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { useI18n } from "@/context/I18nContext";
import type { JobPosting } from "@/types/models";
import { formatSalaryRange, formatShortDate } from "@/utils/format";

export function JobDetailPage() {
  const { id } = useParams();
  const { user, refreshSession } = useAuth();
  const { locale, t } = useI18n();
  const navigate = useNavigate();

  const [job, setJob] = useState<JobPosting | null>(null);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverMessage, setCoverMessage] = useState("");
  const [desiredStartDate, setDesiredStartDate] = useState("");
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);

  useEffect(() => {
    setDesiredStartDate(t("availability.within_1m"));
  }, [locale, t]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.jobs
      .get(id)
      .then((res) => setJob(res.job))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id, user?.id, locale]);

  const handleToggleSave = async () => {
    if (!job) return;
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.role !== "seeker") return;

    if (job.saved) {
      await api.seeker.unsaveJob(job.id);
    } else {
      await api.seeker.saveJob(job.id);
    }
    setJob({ ...job, saved: !job.saved });
    await refreshSession();
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!job) return;
    setApplying(true);
    setApplyError(null);
    try {
      const res = await api.seeker.apply({
        job_posting_id: job.id,
        cover_message: coverMessage,
        desired_start_date: desiredStartDate,
      });
      setJob({ ...job, applied: true, applications_count: job.applications_count + 1 });
      setShowApplyModal(false);
      await refreshSession();
      navigate(`/messages?conversation=${res.conversation_id}`);
    } catch (err) {
      setApplyError(
        err instanceof ApiError
          ? err.details.join(" / ") || err.message
          : t("jobDetail.applyError")
      );
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">{t("jobDetail.notFound")}</h1>
        <Link to="/jobs" className="mt-4 inline-block text-sm font-semibold text-emerald-700">
          {t("jobDetail.backToAll")}
        </Link>
      </div>
    );
  }

  const prefDisplay = job.prefecture_label || job.prefecture;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("jobDetail.backToSearch")}
      </Link>

      {/* Main Header Card */}
      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            {job.occupation.name}
          </span>
          <span className="rounded-md bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {job.employment_type_label}
          </span>
          {job.match_score !== null && (
            <span className="inline-flex items-center gap-1 rounded-md bg-teal-600 px-3 py-1 text-xs font-bold text-white">
              <Sparkles className="h-3.5 w-3.5" />
              {t("jobDetail.profileMatch", { score: job.match_score })}
            </span>
          )}
        </div>

        <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">{job.title}</h1>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
            <Building2 className="h-4 w-4 text-emerald-600" />
            {job.facility.name}
            {job.facility.verified && <BadgeCheck className="h-4 w-4 text-emerald-600" />}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-4 w-4 text-slate-400" />
            {locale === "ja" ? `${prefDisplay} ${job.city}` : `${prefDisplay}, ${job.city}`}
          </span>
          {job.nearest_station && (
            <span className="inline-flex items-center gap-1">
              <Train className="h-4 w-4 text-slate-400" />
              {job.nearest_station}
            </span>
          )}
        </div>

        {job.match_reasons.length > 0 && (
          <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50/60 p-3.5">
            <div className="text-xs font-bold tracking-wide text-teal-800">
              {t("jobDetail.matchReasonsTitle")}
            </div>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {job.match_reasons.map((r) => (
                <span
                  key={r}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-teal-800 shadow-2xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
                  {r}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Compensation + Action Row */}
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl bg-slate-50 p-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-xs font-semibold tracking-wide text-slate-500">
              {t("jobDetail.annualComp")}
            </div>
            <div className="text-2xl font-extrabold text-emerald-700">
              {formatSalaryRange(job.salary_min, job.salary_max, locale)}
            </div>
            <div className="text-xs text-slate-500">
              {t("jobDetail.publishedMeta", {
                date: formatShortDate(job.published_at, locale),
                views: job.views_count,
                apps: job.applications_count,
              })}
            </div>
          </div>

          {(!user || user.role === "seeker") && (
            <div className="flex w-full gap-2.5 sm:w-auto">
              <button
                type="button"
                onClick={handleToggleSave}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-bold transition sm:flex-initial ${
                  job.saved
                    ? "border-amber-300 bg-amber-50 text-amber-700"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Bookmark
                  className={`h-4 w-4 ${job.saved ? "fill-amber-500 text-amber-500" : ""}`}
                />
                {job.saved ? t("jobCard.kept") : t("jobCard.keep")}
              </button>

              {job.applied ? (
                <Link
                  to="/seeker/applications"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-bold text-white sm:flex-initial"
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  {t("jobDetail.appliedViewStatus")}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => (user ? setShowApplyModal(true) : navigate("/login"))}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 sm:flex-initial"
                >
                  <Send className="h-4 w-4" />
                  {t("jobDetail.applyDirectly")}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Feature Tags */}
        {job.feature_tag_labels.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {job.feature_tag_labels.map((label) => (
              <span
                key={label}
                className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800"
              >
                {label}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Details & Facility Info */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">{t("jobDetail.roleOverview")}</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {job.description}
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">{t("jobDetail.conditionsTitle")}</h2>
            <dl className="mt-4 divide-y divide-slate-100 text-sm">
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="font-semibold text-slate-500">{t("jobDetail.requirements")}</dt>
                <dd className="text-slate-800 sm:col-span-2">
                  {job.requirements || t("jobDetail.requirementsFallback")}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="flex items-center gap-1.5 font-semibold text-slate-500">
                  <Clock className="h-4 w-4" /> {t("jobDetail.workingHours")}
                </dt>
                <dd className="text-slate-800 sm:col-span-2">
                  {job.working_hours || t("jobDetail.workingHoursFallback")}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="flex items-center gap-1.5 font-semibold text-slate-500">
                  <Calendar className="h-4 w-4" /> {t("jobDetail.holidays")}
                </dt>
                <dd className="text-slate-800 sm:col-span-2">
                  {job.holidays || t("jobDetail.holidaysFallback")}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="font-semibold text-slate-500">{t("jobDetail.benefits")}</dt>
                <dd className="text-slate-800 sm:col-span-2">
                  {job.benefits || t("jobDetail.benefitsFallback")}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        {/* Facility Sidebar */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="text-xs font-bold tracking-wide text-emerald-700">
              {t("jobDetail.hiringFacility")}
            </div>
            <h3 className="mt-1 text-lg font-bold text-slate-900">{job.facility.name}</h3>
            <div className="text-xs font-medium text-slate-500">
              {job.facility.facility_type_label}
            </div>

            {job.facility.description && (
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {job.facility.description}
              </p>
            )}

            <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
              <div className="flex justify-between gap-2">
                <dt className="font-semibold text-slate-500">{t("jobDetail.address")}</dt>
                <dd className="text-right text-slate-800">
                  {job.facility.address_line ||
                    `${job.facility.prefecture_label || job.facility.prefecture} ${job.facility.city}`}
                </dd>
              </div>
              {job.facility.bed_count !== null &&
                job.facility.bed_count !== undefined &&
                job.facility.bed_count > 0 && (
                  <div className="flex justify-between">
                    <dt className="font-semibold text-slate-500">{t("jobDetail.bedCount")}</dt>
                    <dd className="font-semibold text-slate-800">
                      {t("jobDetail.bedsUnit", { count: job.facility.bed_count })}
                    </dd>
                  </div>
                )}
              {job.facility.staff_count && (
                <div className="flex justify-between">
                  <dt className="flex items-center gap-1 font-semibold text-slate-500">
                    <Users className="h-3.5 w-3.5" /> {t("jobDetail.staffCount")}
                  </dt>
                  <dd className="font-semibold text-slate-800">
                    {t("jobDetail.staffUnit", { count: job.facility.staff_count })}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </aside>
      </div>

      {/* Direct Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-bold text-slate-900">
              {t("jobDetail.applyModalTitle", { facility: job.facility.name })}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t("jobDetail.applyModalRole")}
              <span className="font-semibold text-slate-800">{job.title}</span>
            </p>

            {applyError && (
              <div className="mt-3 rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {applyError}
              </div>
            )}

            <form onSubmit={handleApply} className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700">
                  {t("jobDetail.desiredStart")}
                </label>
                <select
                  value={desiredStartDate}
                  onChange={(e) => setDesiredStartDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                >
                  <option value={t("availability.immediate")}>{t("availability.immediate")}</option>
                  <option value={t("availability.within_1m")}>{t("availability.within_1m")}</option>
                  <option value={t("availability.within_3m")}>{t("availability.within_3m")}</option>
                  <option value={t("availability.open")}>{t("availability.open")}</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700">
                  {t("jobDetail.coverMessage")}
                </label>
                <textarea
                  rows={4}
                  required
                  value={coverMessage}
                  onChange={(e) => setCoverMessage(e.target.value)}
                  placeholder={t("jobDetail.coverPlaceholder")}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {t("jobDetail.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={applying}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {applying ? t("jobDetail.submitting") : t("jobDetail.submitApplication")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
