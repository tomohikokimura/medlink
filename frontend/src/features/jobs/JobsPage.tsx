import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Filter, RotateCcw, Search } from "lucide-react";
import { api } from "@/api/client";
import { JobCard } from "@/components/JobCard";
import { useAuth } from "@/context/AuthContext";
import { useI18n } from "@/context/I18nContext";
import type { JobPosting, PaginationMeta } from "@/types/models";

const SALARY_THRESHOLDS = [400, 500, 600, 1000, 1500];

export function JobsPage() {
  const { meta, user, refreshSession } = useAuth();
  const { locale, t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);

  const occupation = searchParams.get("occupation") || "";
  const prefecture = searchParams.get("prefecture") || "";
  const employmentType = searchParams.get("employment_type") || "";
  const facilityType = searchParams.get("facility_type") || "";
  const minSalary = searchParams.get("min_salary") || "";
  const sort = searchParams.get("sort") || "newest";
  const q = searchParams.get("q") || "";
  const page = Number(searchParams.get("page") || "1");
  const selectedTags = searchParams.getAll("tags");

  const [keywordInput, setKeywordInput] = useState(q);

  useEffect(() => {
    setKeywordInput(q);
  }, [q]);

  useEffect(() => {
    setLoading(true);
    api.jobs
      .list({
        occupation,
        prefecture,
        employment_type: employmentType,
        facility_type: facilityType,
        min_salary: minSalary,
        sort,
        q,
        page,
        tags: selectedTags,
      })
      .then((res) => {
        setJobs(res.jobs);
        setPagination(res.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [
    occupation,
    prefecture,
    employmentType,
    facilityType,
    minSalary,
    sort,
    q,
    page,
    selectedTags.join(","),
    user?.id,
    locale,
  ]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    next.set("page", "1");
    setSearchParams(next);
  };

  const toggleTag = (tag: string) => {
    const next = new URLSearchParams(searchParams);
    const current = next.getAll("tags");
    next.delete("tags");
    const updated = current.includes(tag)
      ? current.filter((item) => item !== tag)
      : [...current, tag];
    updated.forEach((item) => next.append("tags", item));
    next.set("page", "1");
    setSearchParams(next);
  };

  const resetFilters = () => {
    setKeywordInput("");
    setSearchParams({});
  };

  const handleToggleSave = async (job: JobPosting) => {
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
    setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, saved: !j.saved } : j)));
    await refreshSession();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t("jobs.pageTitle")}</h1>
          <p className="mt-1 text-sm text-slate-600">
            {pagination
              ? t("jobs.matchingCount", { count: pagination.total_count })
              : t("jobs.loadingCount")}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold tracking-wide text-slate-500">
            {t("jobs.sortBy")}
          </label>
          <select
            value={sort}
            onChange={(e) => updateParam("sort", e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800"
          >
            <option value="newest">{t("jobs.sortNewest")}</option>
            <option value="salary_desc">{t("jobs.sortSalaryDesc")}</option>
            <option value="popular">{t("jobs.sortPopular")}</option>
          </select>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-3">
          <div className="sticky top-20 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Filter className="h-4 w-4 text-emerald-600" />
                {t("jobs.filters")}
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-emerald-700"
              >
                <RotateCcw className="h-3 w-3" />
                {t("jobs.reset")}
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateParam("q", keywordInput.trim());
              }}
            >
              <label className="block text-xs font-bold tracking-wide text-slate-500">
                {t("jobs.keywordLabel")}
              </label>
              <div className="mt-1.5 flex gap-1.5">
                <input
                  type="text"
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  placeholder={t("jobs.keywordPlaceholder")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  aria-label={t("home.searchButton")}
                  className="rounded-lg bg-emerald-600 px-3 text-white hover:bg-emerald-700"
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </form>

            <div>
              <label className="block text-xs font-bold tracking-wide text-slate-500">
                {t("jobs.professionLabel")}
              </label>
              <select
                value={occupation}
                onChange={(e) => updateParam("occupation", e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">{t("jobs.allProfessions")}</option>
                {meta?.occupations.map((occ) => (
                  <option key={occ.id} value={occ.slug}>
                    {occ.name} ({occ.published_jobs_count ?? 0})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold tracking-wide text-slate-500">
                {t("jobs.prefectureLabel")}
              </label>
              <select
                value={prefecture}
                onChange={(e) => updateParam("prefecture", e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">{t("jobs.allPrefectures")}</option>
                {meta?.prefectures.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold tracking-wide text-slate-500">
                {t("jobs.employmentTypeLabel")}
              </label>
              <select
                value={employmentType}
                onChange={(e) => updateParam("employment_type", e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">{t("jobs.anyType")}</option>
                {meta?.employment_types.map((et) => (
                  <option key={et.value} value={et.value}>
                    {et.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold tracking-wide text-slate-500">
                {t("jobs.facilityTypeLabel")}
              </label>
              <select
                value={facilityType}
                onChange={(e) => updateParam("facility_type", e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">{t("jobs.anyFacility")}</option>
                {meta?.facility_types.map((ft) => (
                  <option key={ft.value} value={ft.value}>
                    {ft.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold tracking-wide text-slate-500">
                {t("jobs.minSalaryLabel")}
              </label>
              <select
                value={minSalary}
                onChange={(e) => updateParam("min_salary", e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">{t("jobs.noMinimum")}</option>
                {SALARY_THRESHOLDS.map((man) => (
                  <option key={man} value={String(man * 10_000)}>
                    {locale === "ja"
                      ? t("jobs.salaryOption", { amount: man.toLocaleString("ja-JP") })
                      : `¥${(man / 100).toFixed(1)}M+`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="text-xs font-bold tracking-wide text-slate-500">
                {t("jobs.featuresLabel")}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {meta?.feature_tags.map((tag) => {
                  const active = selectedTags.includes(tag.value);
                  return (
                    <button
                      key={tag.value}
                      type="button"
                      onClick={() => toggleTag(tag.value)}
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                        active
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300"
                      }`}
                    >
                      {tag.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>

        {/* Job Results */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-52 animate-pulse rounded-2xl bg-slate-200" />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <p className="text-base font-semibold text-slate-800">{t("jobs.emptyTitle")}</p>
              <p className="mt-1 text-sm text-slate-500">{t("jobs.emptySubtitle")}</p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                {t("jobs.clearFilters")}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onToggleSave={handleToggleSave}
                  showSaveButton={!user || user.role === "seeker"}
                />
              ))}

              {pagination && pagination.total_pages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateParam("page", String(page - 1))}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium disabled:opacity-50"
                  >
                    {t("jobs.previous")}
                  </button>
                  <span className="text-sm text-slate-600">
                    {t("jobs.pageOf", { page: pagination.page, total: pagination.total_pages })}
                  </span>
                  <button
                    type="button"
                    disabled={page >= pagination.total_pages}
                    onClick={() => updateParam("page", String(page + 1))}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium disabled:opacity-50"
                  >
                    {t("jobs.next")}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
