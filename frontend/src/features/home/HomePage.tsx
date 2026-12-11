import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
} from "lucide-react";
import { api } from "@/api/client";
import { JobCard } from "@/components/JobCard";
import { useAuth } from "@/context/AuthContext";
import type { JobPosting } from "@/types/models";

export function HomePage() {
  const { meta, user, refreshSession } = useAuth();
  const navigate = useNavigate();

  const [occupation, setOccupation] = useState("");
  const [prefecture, setPrefecture] = useState("");
  const [keyword, setKeyword] = useState("");
  const [featuredJobs, setFeaturedJobs] = useState<JobPosting[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);

  useEffect(() => {
    api.jobs
      .list({ per_page: 6, sort: "popular" })
      .then((res) => setFeaturedJobs(res.jobs))
      .catch(console.error)
      .finally(() => setLoadingJobs(false));
  }, [user?.id]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (occupation) params.set("occupation", occupation);
    if (prefecture) params.set("prefecture", prefecture);
    if (keyword.trim()) params.set("q", keyword.trim());
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ""}`);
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
    setFeaturedJobs((prev) =>
      prev.map((j) => (j.id === job.id ? { ...j, saved: !j.saved } : j))
    );
    await refreshSession();
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-700 via-teal-700 to-emerald-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-50 backdrop-blur">
              <ShieldCheck className="h-3.5 w-3.5" />
              Direct Recruiting & Scouts for Healthcare Professionals
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Find your next role in medicine, nursing, pharmacy & care.
            </h1>
            <p className="mt-4 text-base text-emerald-100 sm:text-lg">
              Connect directly with verified hospitals, clinics, pharmacies, and rehabilitation
              centers — apply directly or let top facilities scout your anonymized medical profile.
            </p>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-8 grid grid-cols-1 gap-3 rounded-2xl bg-white p-3 text-slate-900 shadow-xl sm:grid-cols-12"
          >
            <div className="sm:col-span-4">
              <label className="sr-only">Medical Profession</label>
              <select
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-medium text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
              >
                <option value="">All Medical Professions</option>
                {meta?.occupations.map((occ) => (
                  <option key={occ.id} value={occ.slug}>
                    {occ.name} ({occ.published_jobs_count ?? 0})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="sr-only">Prefecture</label>
              <select
                value={prefecture}
                onChange={(e) => setPrefecture(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-medium text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
              >
                <option value="">All Prefectures</option>
                {meta?.prefectures.map((pref) => (
                  <option key={pref} value={pref}>
                    {pref}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="sr-only">Keyword</label>
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="ICU, Pharmacy, MRI, Station..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
              >
                <Search className="h-4 w-4" />
                Search
              </button>
            </div>
          </form>

          {/* Platform Live Stats */}
          {meta && (
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/15 pt-6 sm:max-w-xl">
              <div>
                <div className="text-2xl font-extrabold">{meta.stats.total_published_jobs}</div>
                <div className="text-xs text-emerald-100">Active Medical Jobs</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold">{meta.stats.total_facilities}</div>
                <div className="text-xs text-emerald-100">Verified Facilities</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold">
                  {meta.stats.total_scoutable_professionals}
                </div>
                <div className="text-xs text-emerald-100">Scoutable Specialists</div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Browse by Medical Profession Grid (Job Medley signature navigation) */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Browse by Medical Profession</h2>
            <p className="mt-1 text-sm text-slate-600">
              Select your license or clinical specialty to explore open positions.
            </p>
          </div>
          <Link
            to="/jobs"
            className="hidden items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800 sm:inline-flex"
          >
            View all jobs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {meta?.occupations.map((occ) => (
            <Link
              key={occ.id}
              to={`/jobs?occupation=${occ.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:border-emerald-400 hover:bg-emerald-50/30"
            >
              <div className="flex items-center justify-between">
                <Stethoscope className="h-5 w-5 text-emerald-600" />
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 group-hover:bg-emerald-100 group-hover:text-emerald-800">
                  {occ.published_jobs_count ?? 0} jobs
                </span>
              </div>
              <div className="mt-3">
                <div className="font-semibold text-slate-900 group-hover:text-emerald-800">
                  {occ.name}
                </div>
                <div className="mt-0.5 text-xs capitalize text-slate-500">
                  {occ.category.replace("_", " ")}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Open Roles */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Popular Medical Positions</h2>
            <p className="mt-1 text-sm text-slate-600">
              Transparent compensation, shift structures, and direct facility messaging.
            </p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            All postings <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loadingJobs ? (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featuredJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onToggleSave={handleToggleSave}
                showSaveButton={!user || user.role === "seeker"}
              />
            ))}
          </div>
        )}
      </section>

      {/* Dual-sided Marketplace Value Props */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-7">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-900">For Medical Professionals</h3>
            <p className="mt-2 text-sm text-slate-600">
              Create your licensed profile once to unlock personalized match scores, direct
              applications with zero agency pressure, and private scouts from top facilities.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Anonymized profile stays private until you accept a scout
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Filter by shift policy, station distance, weekends off & childcare
              </li>
            </ul>
            <Link
              to={user?.role === "seeker" ? "/seeker/profile" : "/register?role=seeker"}
              className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              {user?.role === "seeker" ? "Update My Resume" : "Create Seeker Profile"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
              <Building2 className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-900">
              For Hospitals, Clinics & Pharmacies
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Publish unlimited job openings, track applicants through your selection pipeline, and
              proactively scout licensed clinicians matched to your open roles.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <Users className="h-4 w-4 text-emerald-600" />
                Ranked candidate match scores for every open posting
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Direct messaging built into every application and accepted scout
              </li>
            </ul>
            <Link
              to={user?.role === "employer" ? "/employer/dashboard" : "/register?role=employer"}
              className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              {user?.role === "employer" ? "Open Employer Dashboard" : "Recruit on MedLink"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
