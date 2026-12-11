import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Bookmark,
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
  Train,
} from "lucide-react";
import { useI18n } from "@/context/I18nContext";
import type { JobPosting } from "@/types/models";
import { formatSalaryRange } from "@/utils/format";

interface JobCardProps {
  job: JobPosting;
  onToggleSave?: (job: JobPosting) => void;
  showSaveButton?: boolean;
}

export function JobCard({ job, onToggleSave, showSaveButton = true }: JobCardProps) {
  const { locale, t } = useI18n();
  const prefDisplay = job.prefecture_label || job.prefecture;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              {job.occupation.name}
            </span>
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              {job.employment_type_label}
            </span>
            {job.match_score !== null && (
              <span className="inline-flex items-center gap-1 rounded-md bg-teal-600 px-2.5 py-1 text-xs font-bold text-white">
                <Sparkles className="h-3 w-3" />
                {t("jobCard.matchBadge", { score: job.match_score })}
              </span>
            )}
          </div>

          {showSaveButton && onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(job)}
              aria-label={job.saved ? t("jobCard.unkeepAria") : t("jobCard.keepAria")}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                job.saved
                  ? "border-amber-300 bg-amber-50 text-amber-700"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${job.saved ? "fill-amber-500 text-amber-500" : ""}`}
              />
              {job.saved ? t("jobCard.kept") : t("jobCard.keep")}
            </button>
          )}
        </div>

        <Link to={`/jobs/${job.id}`} className="block">
          <h3 className="text-lg font-bold leading-snug text-slate-900 group-hover:text-emerald-700">
            {job.title}
          </h3>
        </Link>

        <div className="mt-2 flex items-center gap-1.5 text-sm font-medium text-slate-700">
          <Building2 className="h-4 w-4 text-slate-400" />
          <span>{job.facility.name}</span>
          {job.facility.verified && (
            <BadgeCheck
              className="h-4 w-4 text-emerald-600"
              aria-label={t("jobCard.verifiedAria")}
            />
          )}
          <span className="text-xs text-slate-400">• {job.facility.facility_type_label}</span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-1.5 rounded-xl bg-slate-50 p-3 text-sm sm:grid-cols-2">
          <div>
            <span className="text-xs font-medium tracking-wide text-slate-500">
              {t("jobCard.compensation")}
            </span>
            <div className="font-bold text-emerald-700">
              {formatSalaryRange(job.salary_min, job.salary_max, locale)}
            </div>
          </div>
          <div>
            <span className="text-xs font-medium tracking-wide text-slate-500">
              {t("jobCard.location")}
            </span>
            <div className="flex items-center gap-1 font-medium text-slate-800">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              {locale === "ja" ? `${prefDisplay} ${job.city}` : `${prefDisplay}, ${job.city}`}
            </div>
            {job.nearest_station && (
              <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                <Train className="h-3 w-3" />
                {job.nearest_station}
              </div>
            )}
          </div>
        </div>

        <p className="mt-3 line-clamp-2 text-sm text-slate-600">{job.description}</p>

        {job.feature_tag_labels.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {job.feature_tag_labels.slice(0, 5).map((label) => (
              <span
                key={label}
                className="rounded-full border border-emerald-200 bg-emerald-50/50 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
              >
                {label}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <div className="flex items-center gap-3 text-xs text-slate-500">
          {job.working_hours && (
            <span className="inline-flex max-w-[210px] items-center gap-1 truncate">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              {job.working_hours}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {job.applied && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              {t("jobCard.applied")}
            </span>
          )}
          <Link
            to={`/jobs/${job.id}`}
            className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            {t("jobCard.viewDetails")}
          </Link>
        </div>
      </div>
    </article>
  );
}
