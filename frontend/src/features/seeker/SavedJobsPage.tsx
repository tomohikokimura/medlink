import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark } from "lucide-react";
import { api } from "@/api/client";
import { JobCard } from "@/components/JobCard";
import { useAuth } from "@/context/AuthContext";
import { useI18n } from "@/context/I18nContext";
import type { JobPosting } from "@/types/models";

export function SavedJobsPage() {
  const { refreshSession } = useAuth();
  const { locale, t } = useI18n();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.seeker
      .listSavedJobs()
      .then((res) => setJobs(res.jobs))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [locale]);

  const handleUnsave = async (job: JobPosting) => {
    await api.seeker.unsaveJob(job.id);
    setJobs((prev) => prev.filter((j) => j.id !== job.id));
    await refreshSession();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-extrabold text-slate-900">{t("seekerSaved.title")}</h1>
      <p className="mt-1 text-sm text-slate-600">{t("seekerSaved.subtitle")}</p>

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-2xl bg-slate-200" />
      ) : jobs.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Bookmark className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 text-base font-semibold text-slate-800">
            {t("seekerSaved.emptyTitle")}
          </p>
          <p className="mt-1 text-sm text-slate-500">{t("seekerSaved.emptySubtitle")}</p>
          <Link
            to="/jobs"
            className="mt-4 inline-block rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            {t("seekerSaved.browseJobs")}
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} onToggleSave={handleUnsave} />
          ))}
        </div>
      )}
    </div>
  );
}
