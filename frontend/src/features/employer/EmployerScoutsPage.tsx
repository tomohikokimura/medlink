import { useEffect, useState } from "react";
import { Award, CheckCircle2, MapPin, Send, Shield, Sparkles } from "lucide-react";
import { api, ApiError } from "@/api/client";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import type { JobPosting, Scout, SeekerProfile } from "@/types/models";
import { formatSalaryRange, formatShortDate } from "@/utils/format";

export function EmployerScoutsPage() {
  const { meta } = useAuth();
  const [tab, setTab] = useState<"search" | "sent">("search");
  const [employerJobs, setEmployerJobs] = useState<JobPosting[]>([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [occupationId, setOccupationId] = useState("");
  const [prefecture, setPrefecture] = useState("");
  const [minExperience, setMinExperience] = useState("");

  const [candidates, setCandidates] = useState<SeekerProfile[]>([]);
  const [sentScouts, setSentScouts] = useState<Scout[]>([]);
  const [loading, setLoading] = useState(true);

  const [scoutTarget, setScoutTarget] = useState<SeekerProfile | null>(null);
  const [scoutMessage, setScoutMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.employer.listJobs(), api.employer.listScouts()])
      .then(([jobsRes, scoutsRes]) => {
        const published = jobsRes.jobs.filter((j) => j.status === "published");
        setEmployerJobs(published);
        if (published[0]) setSelectedJobId(String(published[0].id));
        setSentScouts(scoutsRes.scouts);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    api.employer
      .searchCandidates({
        occupation_id: occupationId,
        prefecture,
        min_experience: minExperience,
        job_posting_id: selectedJobId,
      })
      .then((res) => setCandidates(res.candidates))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [occupationId, prefecture, minExperience, selectedJobId]);

  const openScoutModal = (candidate: SeekerProfile) => {
    setScoutTarget(candidate);
    setSendError(null);
    const job = employerJobs.find((j) => String(j.id) === selectedJobId);
    setScoutMessage(
      `Hello! We reviewed your anonymized profile (${candidate.anonymized_code}) and were impressed by your clinical experience. We would love to invite you to learn more about our ${job?.title || "open medical role"} and arrange a casual facility tour.`
    );
  };

  const handleSendScout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scoutTarget || !selectedJobId) return;
    setSending(true);
    setSendError(null);
    try {
      const res = await api.employer.sendScout({
        recipient_id: scoutTarget.user_id,
        job_posting_id: Number(selectedJobId),
        message: scoutMessage,
      });
      setSentScouts((prev) => [res.scout, ...prev]);
      setCandidates((prev) =>
        prev.map((c) => (c.user_id === scoutTarget.user_id ? { ...c, already_scouted: true } : c))
      );
      setScoutTarget(null);
    } catch (err) {
      setSendError(
        err instanceof ApiError ? err.details.join(", ") || err.message : "Failed to send scout"
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-amber-500" />
            <h1 className="text-2xl font-extrabold text-slate-900">Scout Medical Talent</h1>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Discover anonymized licensed clinicians ranked by compatibility with your open roles.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setTab("search")}
            className={`rounded-lg px-4 py-1.5 text-sm font-semibold ${
              tab === "search" ? "bg-emerald-600 text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Find Candidates ({candidates.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("sent")}
            className={`rounded-lg px-4 py-1.5 text-sm font-semibold ${
              tab === "sent" ? "bg-emerald-600 text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Sent Scouts ({sentScouts.length})
          </button>
        </div>
      </div>

      {tab === "search" ? (
        <>
          {/* Filter & Target Job Bar */}
          <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:grid-cols-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-emerald-700">
                Target Job Posting (for Match Score)
              </label>
              <select
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-emerald-300 bg-emerald-50/40 px-3 py-2 text-sm font-medium"
              >
                {employerJobs.length === 0 && <option value="">No published jobs</option>}
                {employerJobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                Profession
              </label>
              <select
                value={occupationId}
                onChange={(e) => setOccupationId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">All Professions</option>
                {meta?.occupations.map((occ) => (
                  <option key={occ.id} value={occ.id}>
                    {occ.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                Preferred Prefecture
              </label>
              <select
                value={prefecture}
                onChange={(e) => setPrefecture(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Any Prefecture</option>
                {meta?.prefectures.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                Min Experience
              </label>
              <select
                value={minExperience}
                onChange={(e) => setMinExperience(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Any Experience</option>
                <option value="2">2+ years</option>
                <option value="5">5+ years</option>
                <option value="8">8+ years</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="mt-6 h-56 animate-pulse rounded-2xl bg-slate-200" />
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              {candidates.map((cand) => (
                <article
                  key={cand.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-700">
                        <Shield className="h-3.5 w-3.5 text-emerald-600" />
                        {cand.anonymized_code}
                      </span>
                      {cand.match_score !== undefined && cand.match_score !== null && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-teal-600 px-2.5 py-0.5 text-xs font-bold text-white">
                          <Sparkles className="h-3 w-3" />
                          {cand.match_score}% Match
                        </span>
                      )}
                    </div>

                    <h2 className="mt-3 text-base font-bold text-slate-900">
                      {cand.headline || cand.primary_occupation?.name || "Licensed Professional"}
                    </h2>

                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span className="font-semibold text-emerald-700">
                        {cand.primary_occupation?.name}
                      </span>
                      <span>• {cand.years_experience} yrs experience</span>
                      <span>• Available: {cand.available_from}</span>
                    </div>

                    {cand.bio && <p className="mt-2.5 line-clamp-2 text-sm text-slate-600">{cand.bio}</p>}

                    {cand.licenses.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {cand.licenses.map((lic, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
                          >
                            <Award className="h-3 w-3" />
                            {lic.name}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      {cand.preferred_prefectures.length > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {cand.preferred_prefectures.join(", ")}
                        </span>
                      )}
                      {cand.desired_salary_min && (
                        <span>Target: {formatSalaryRange(cand.desired_salary_min, null)}</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
                    {cand.already_scouted ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        Scout Already Sent for Selected Job
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!selectedJobId}
                        onClick={() => openScoutModal(cand)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Send Scout
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="mt-6 space-y-4">
          {sentScouts.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              You have not sent any scouts yet.
            </div>
          ) : (
            sentScouts.map((scout) => (
              <div
                key={scout.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={scout.status} />
                    <span className="font-bold text-slate-900">
                      {scout.candidate?.full_name || scout.candidate?.anonymized_code}
                    </span>
                    <span className="text-xs text-slate-500">
                      ({scout.candidate?.primary_occupation?.name})
                    </span>
                  </div>
                  <span className="text-xs text-slate-400">
                    Sent {formatShortDate(scout.created_at)}
                  </span>
                </div>
                <div className="mt-1 text-sm font-medium text-emerald-700">
                  Role: {scout.job_posting.title}
                </div>
                <p className="mt-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                  "{scout.message}"
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Send Scout Modal */}
      {scoutTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-bold text-slate-900">
              Send Scout to {scoutTarget.anonymized_code}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{scoutTarget.headline}</p>

            {sendError && (
              <div className="mt-3 rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {sendError}
              </div>
            )}

            <form onSubmit={handleSendScout} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700">
                  Attach Job Posting
                </label>
                <select
                  required
                  value={selectedJobId}
                  onChange={(e) => setSelectedJobId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                >
                  {employerJobs.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700">
                  Personalized Scout Message
                </label>
                <textarea
                  rows={4}
                  required
                  value={scoutMessage}
                  onChange={(e) => setScoutMessage(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setScoutTarget(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {sending ? "Sending..." : "Send Scout Invitation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
