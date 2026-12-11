import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Filter, RotateCcw, Search } from "lucide-react";
import { api } from "@/api/client";
import { JobCard } from "@/components/JobCard";
import { useAuth } from "@/context/AuthContext";
import type { JobPosting, PaginationMeta } from "@/types/models";

export function JobsPage() {
  const { meta, user, refreshSession } = useAuth();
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
      ? current.filter((t) => t !== tag)
      : [...current, tag];
    updated.forEach((t) => next.append("tags", t));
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
          <h1 className="text-2xl font-extrabold text-slate-900">Medical & Healthcare Jobs</h1>
          <p className="mt-1 text-sm text-slate-600">
            {pagination ? `${pagination.total_count} matching open positions` : "Loading positions..."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Sort by
          </label>
          <select
            value={sort}
            onChange={(e) => updateParam("sort", e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800"
          >
            <option value="newest">Newest First</option>
            <option value="salary_desc">Highest Salary</option>
            <option value="popular">Most Popular</option>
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
                Filters
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-emerald-700"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateParam("q", keywordInput.trim());
              }}
            >
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                Keyword
              </label>
              <div className="mt-1.5 flex gap-1.5">
                <input
                  type="text"
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  placeholder="ICU, Umeda, MRI..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  aria-label="Search keyword"
                  className="rounded-lg bg-emerald-600 px-3 text-white hover:bg-emerald-700"
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </form>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                Medical Profession
              </label>
              <select
                value={occupation}
                onChange={(e) => updateParam("occupation", e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">All Professions</option>
                {meta?.occupations.map((occ) => (
                  <option key={occ.id} value={occ.slug}>
                    {occ.name} ({occ.published_jobs_count ?? 0})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                Prefecture
              </label>
              <select
                value={prefecture}
                onChange={(e) => updateParam("prefecture", e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">All Prefectures</option>
                {meta?.prefectures.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                Employment Type
              </label>
              <select
                value={employmentType}
                onChange={(e) => updateParam("employment_type", e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Any Type</option>
                {meta?.employment_types.map((et) => (
                  <option key={et.value} value={et.value}>
                    {et.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                Facility Type
              </label>
              <select
                value={facilityType}
                onChange={(e) => updateParam("facility_type", e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Any Facility</option>
                {meta?.facility_types.map((ft) => (
                  <option key={ft.value} value={ft.value}>
                    {ft.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                Minimum Annual Salary
              </label>
              <select
                value={minSalary}
                onChange={(e) => updateParam("min_salary", e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">No Minimum</option>
                <option value="4000000">¥4.0M+</option>
                <option value="5000000">¥5.0M+</option>
                <option value="6000000">¥6.0M+</option>
                <option value="10000000">¥10.0M+</option>
                <option value="15000000">¥15.0M+</option>
              </select>
            </div>

            <div>
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Workplace Features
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
              <p className="text-base font-semibold text-slate-800">
                No medical positions match your current filters.
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Try broadening your prefecture, salary, or feature tag criteria.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Clear All Filters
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
                    Previous
                  </button>
                  <span className="text-sm text-slate-600">
                    Page {pagination.page} of {pagination.total_pages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= pagination.total_pages}
                    onClick={() => updateParam("page", String(page + 1))}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium disabled:opacity-50"
                  >
                    Next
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
