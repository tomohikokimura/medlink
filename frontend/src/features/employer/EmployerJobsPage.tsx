import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Edit3, Eye, Plus, Trash2 } from "lucide-react";
import { api, ApiError } from "@/api/client";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useI18n } from "@/context/I18nContext";
import type { JobPosting } from "@/types/models";
import { formatSalaryRange } from "@/utils/format";

interface JobFormState {
  id?: number;
  occupation_id: string;
  title: string;
  employment_type: string;
  status: string;
  salary_min: string;
  salary_max: string;
  prefecture: string;
  city: string;
  nearest_station: string;
  description: string;
  requirements: string;
  working_hours: string;
  holidays: string;
  benefits: string;
  feature_tags: string[];
}

const emptyForm: JobFormState = {
  occupation_id: "",
  title: "",
  employment_type: "full_time",
  status: "published",
  salary_min: "5000000",
  salary_max: "6500000",
  prefecture: "Tokyo",
  city: "港区",
  nearest_station: "",
  description: "",
  requirements: "",
  working_hours: "08:30〜17:30",
  holidays: "年間休日120日以上",
  benefits: "",
  feature_tags: [],
};

export function EmployerJobsPage() {
  const { meta, refreshMeta } = useAuth();
  const { locale, t, statusLabel } = useI18n();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<JobFormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    api.employer
      .listJobs()
      .then((res) => setJobs(res.jobs))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [locale]);

  const openCreate = () => {
    setForm({
      ...emptyForm,
      occupation_id: meta?.occupations[0] ? String(meta.occupations[0].id) : "",
    });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (job: JobPosting) => {
    setForm({
      id: job.id,
      occupation_id: String(job.occupation.id),
      title: job.title,
      employment_type: job.employment_type,
      status: job.status,
      salary_min: job.salary_min ? String(job.salary_min) : "",
      salary_max: job.salary_max ? String(job.salary_max) : "",
      prefecture: job.prefecture,
      city: job.city,
      nearest_station: job.nearest_station || "",
      description: job.description,
      requirements: job.requirements || "",
      working_hours: job.working_hours || "",
      holidays: job.holidays || "",
      benefits: job.benefits || "",
      feature_tags: job.feature_tags,
    });
    setError(null);
    setModalOpen(true);
  };

  const toggleTag = (tag: string) => {
    setForm((prev) => ({
      ...prev,
      feature_tags: prev.feature_tags.includes(tag)
        ? prev.feature_tags.filter((item) => item !== tag)
        : [...prev.feature_tags, tag],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      occupation_id: Number(form.occupation_id),
      title: form.title,
      employment_type: form.employment_type,
      status: form.status,
      salary_min: form.salary_min ? Number(form.salary_min) : null,
      salary_max: form.salary_max ? Number(form.salary_max) : null,
      prefecture: form.prefecture,
      city: form.city,
      nearest_station: form.nearest_station,
      description: form.description,
      requirements: form.requirements,
      working_hours: form.working_hours,
      holidays: form.holidays,
      benefits: form.benefits,
      feature_tags: form.feature_tags,
    };

    try {
      if (form.id) {
        const res = await api.employer.updateJob(form.id, payload);
        setJobs((prev) => prev.map((j) => (j.id === form.id ? res.job : j)));
      } else {
        const res = await api.employer.createJob(payload);
        setJobs((prev) => [res.job, ...prev]);
      }
      setModalOpen(false);
      await refreshMeta();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.details.join(" / ") || err.message : t("employerJobs.saveError")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(t("employerJobs.deleteConfirm"))) return;
    await api.employer.deleteJob(id);
    setJobs((prev) => prev.filter((j) => j.id !== id));
    await refreshMeta();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t("employerJobs.title")}</h1>
          <p className="mt-1 text-sm text-slate-600">{t("employerJobs.subtitle")}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          {t("employerJobs.newJobButton")}
        </button>
      </div>

      {loading ? (
        <div className="mt-6 h-56 animate-pulse rounded-2xl bg-slate-200" />
      ) : jobs.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-800">{t("employerJobs.emptyTitle")}</p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white"
          >
            {t("employerJobs.createFirst")}
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={job.status} />
                  <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                    {job.occupation.name}
                  </span>
                  <span className="text-xs text-slate-500">{job.employment_type_label}</span>
                </div>
                <h2 className="mt-2 text-lg font-bold text-slate-900">{job.title}</h2>
                <div className="mt-1 text-sm text-slate-600">
                  {job.prefecture_label || job.prefecture} {job.city} •{" "}
                  <strong className="text-emerald-700">
                    {formatSalaryRange(job.salary_min, job.salary_max, locale)}
                  </strong>{" "}
                  •{" "}
                  {t("employerJobs.metaStats", {
                    views: job.views_count,
                    apps: job.applications_count,
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to={`/jobs/${job.id}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Eye className="h-3.5 w-3.5" /> {t("employerJobs.view")}
                </Link>
                <button
                  type="button"
                  onClick={() => openEdit(job)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Edit3 className="h-3.5 w-3.5" /> {t("employerJobs.edit")}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(job.id)}
                  aria-label="Delete job"
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="my-8 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-bold text-slate-900">
              {form.id ? t("employerJobs.modalEditTitle") : t("employerJobs.modalCreateTitle")}
            </h2>

            {error && (
              <div className="mt-3 rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700">
                  {t("employerJobs.jobTitle")}
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder={t("employerJobs.jobTitlePlaceholder")}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    {t("employerJobs.profession")}
                  </label>
                  <select
                    required
                    value={form.occupation_id}
                    onChange={(e) => setForm({ ...form, occupation_id: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {meta?.occupations.map((occ) => (
                      <option key={occ.id} value={occ.id}>
                        {occ.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    {t("employerJobs.employmentType")}
                  </label>
                  <select
                    value={form.employment_type}
                    onChange={(e) => setForm({ ...form, employment_type: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {meta?.employment_types.map((et) => (
                      <option key={et.value} value={et.value}>
                        {et.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    {t("employerJobs.status")}
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {["published", "draft", "paused", "closed"].map((st) => (
                      <option key={st} value={st}>
                        {statusLabel(st)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    {t("employerJobs.minSalary")}
                  </label>
                  <input
                    type="number"
                    step={100000}
                    value={form.salary_min}
                    onChange={(e) => setForm({ ...form, salary_min: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    {t("employerJobs.maxSalary")}
                  </label>
                  <input
                    type="number"
                    step={100000}
                    value={form.salary_max}
                    onChange={(e) => setForm({ ...form, salary_max: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    {t("employerJobs.prefecture")}
                  </label>
                  <select
                    value={form.prefecture}
                    onChange={(e) => setForm({ ...form, prefecture: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {meta?.prefectures.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    {t("employerJobs.city")}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    {t("employerJobs.nearestStation")}
                  </label>
                  <input
                    type="text"
                    value={form.nearest_station}
                    onChange={(e) => setForm({ ...form, nearest_station: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700">
                  {t("employerJobs.description")}
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    {t("employerJobs.requirements")}
                  </label>
                  <input
                    type="text"
                    value={form.requirements}
                    onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    {t("employerJobs.workingHours")}
                  </label>
                  <input
                    type="text"
                    value={form.working_hours}
                    onChange={(e) => setForm({ ...form, working_hours: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    {t("employerJobs.holidays")}
                  </label>
                  <input
                    type="text"
                    value={form.holidays}
                    onChange={(e) => setForm({ ...form, holidays: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    {t("employerJobs.benefits")}
                  </label>
                  <input
                    type="text"
                    value={form.benefits}
                    onChange={(e) => setForm({ ...form, benefits: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700">
                  {t("employerJobs.featureTags")}
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {meta?.feature_tags.map((tag) => {
                    const active = form.feature_tags.includes(tag.value);
                    return (
                      <button
                        key={tag.value}
                        type="button"
                        onClick={() => toggleTag(tag.value)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${
                          active
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-slate-200 bg-slate-50 text-slate-700"
                        }`}
                      >
                        {tag.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  {t("employerJobs.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {saving
                    ? t("employerJobs.saving")
                    : form.id
                      ? t("employerJobs.saveChanges")
                      : t("employerJobs.publishJob")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
