import { useEffect, useState } from "react";
import { CheckCircle2, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { api, ApiError } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import type { LicenseItem, SeekerProfile, WorkHistoryItem } from "@/types/models";

export function SeekerProfilePage() {
  const { meta, refreshSession } = useAuth();
  const [profile, setProfile] = useState<SeekerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.seeker
      .getProfile()
      .then((res) => setProfile(res.profile))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !profile) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  const togglePrefecture = (pref: string) => {
    const next = profile.preferred_prefectures.includes(pref)
      ? profile.preferred_prefectures.filter((p) => p !== pref)
      : [...profile.preferred_prefectures, pref];
    setProfile({ ...profile, preferred_prefectures: next });
  };

  const toggleEmpType = (val: string) => {
    const next = profile.preferred_employment_types.includes(val)
      ? profile.preferred_employment_types.filter((e) => e !== val)
      : [...profile.preferred_employment_types, val];
    setProfile({ ...profile, preferred_employment_types: next });
  };

  const updateLicense = (idx: number, patch: Partial<LicenseItem>) => {
    const next = profile.licenses.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    setProfile({ ...profile, licenses: next });
  };

  const updateHistory = (idx: number, patch: Partial<WorkHistoryItem>) => {
    const next = profile.work_history.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    setProfile({ ...profile, work_history: next });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedToast(false);
    try {
      const res = await api.seeker.updateProfile({
        primary_occupation_id: profile.primary_occupation_id,
        headline: profile.headline,
        bio: profile.bio,
        years_experience: Number(profile.years_experience),
        desired_salary_min: profile.desired_salary_min ? Number(profile.desired_salary_min) : null,
        scoutable: profile.scoutable,
        available_from: profile.available_from,
        preferred_prefectures: profile.preferred_prefectures,
        preferred_employment_types: profile.preferred_employment_types,
        licenses: profile.licenses.filter((l) => l.name.trim()),
        work_history: profile.work_history.filter((w) => w.facility.trim() || w.role.trim()),
      });
      setProfile(res.profile);
      setSavedToast(true);
      await refreshSession();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Medical Profile & Resume</h1>
          <p className="mt-1 text-sm text-slate-600">
            Powers your job match scores and anonymized scout invitations.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800">
          <ShieldCheck className="h-4 w-4" />
          Scout Code: {profile.anonymized_code}
        </div>
      </div>

      {savedToast && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          Profile saved and job match scores refreshed!
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="mt-6 space-y-6">
        {/* Scoutability Banner */}
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <div className="text-base font-bold text-slate-900">Receive Scouts from Facilities</div>
            <p className="text-xs text-slate-500">
              Your name and email remain hidden as <strong>{profile.anonymized_code}</strong> until
              you accept a scout.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={profile.scoutable}
              onChange={(e) => setProfile({ ...profile, scoutable: e.target.checked })}
              className="h-5 w-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-sm font-semibold text-slate-800">
              {profile.scoutable ? "Open to Scouts" : "Hidden"}
            </span>
          </label>
        </div>

        {/* Core Clinical Summary */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">Clinical Summary</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-slate-700">
                Primary Medical Profession
              </label>
              <select
                value={profile.primary_occupation_id ?? ""}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    primary_occupation_id: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              >
                <option value="">Select profession</option>
                {meta?.occupations.map((occ) => (
                  <option key={occ.id} value={occ.id}>
                    {occ.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700">
                Years of Clinical Experience
              </label>
              <input
                type="number"
                min={0}
                max={60}
                value={profile.years_experience}
                onChange={(e) =>
                  setProfile({ ...profile, years_experience: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700">Profile Headline</label>
            <input
              type="text"
              value={profile.headline || ""}
              onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
              placeholder="e.g. Acute Care & ICU Registered Nurse (6 years experience)"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700">
              Self-Introduction / Clinical Strengths
            </label>
            <textarea
              rows={4}
              value={profile.bio || ""}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </section>

        {/* Licenses */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Medical Licenses & Certifications</h2>
            <button
              type="button"
              onClick={() =>
                setProfile({
                  ...profile,
                  licenses: [...profile.licenses, { name: "", year: 2024 }],
                })
              }
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              <Plus className="h-3.5 w-3.5" /> Add License
            </button>
          </div>

          <div className="space-y-2.5">
            {profile.licenses.map((lic, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  value={lic.name}
                  onChange={(e) => updateLicense(idx, { name: e.target.value })}
                  placeholder="License name (e.g. Registered Nurse RN)"
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  value={lic.year}
                  onChange={(e) => updateLicense(idx, { year: Number(e.target.value) })}
                  placeholder="Year"
                  className="w-24 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    setProfile({
                      ...profile,
                      licenses: profile.licenses.filter((_, i) => i !== idx),
                    })
                  }
                  className="rounded-xl border border-slate-200 px-2.5 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Work History */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Clinical Work History</h2>
            <button
              type="button"
              onClick={() =>
                setProfile({
                  ...profile,
                  work_history: [
                    ...profile.work_history,
                    { facility: "", role: "", period: "", summary: "" },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              <Plus className="h-3.5 w-3.5" /> Add Experience
            </button>
          </div>

          <div className="space-y-3">
            {profile.work_history.map((item, idx) => (
              <div key={idx} className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    value={item.facility}
                    onChange={(e) => updateHistory(idx, { facility: e.target.value })}
                    placeholder="Hospital / Clinic Name"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={item.role}
                    onChange={(e) => updateHistory(idx, { role: e.target.value })}
                    placeholder="Department / Role"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={item.period}
                    onChange={(e) => updateHistory(idx, { period: e.target.value })}
                    placeholder="e.g. 2022 - Present"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={item.summary}
                    onChange={(e) => updateHistory(idx, { summary: e.target.value })}
                    placeholder="Key responsibilities & clinical specialties"
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setProfile({
                        ...profile,
                        work_history: profile.work_history.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Desired Conditions */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">Desired Conditions</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-slate-700">
                Target Minimum Annual Salary (JPY)
              </label>
              <input
                type="number"
                step={100000}
                value={profile.desired_salary_min ?? ""}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    desired_salary_min: e.target.value ? Number(e.target.value) : null,
                  })
                }
                placeholder="5500000"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700">Availability</label>
              <select
                value={profile.available_from || "Within 1 month"}
                onChange={(e) => setProfile({ ...profile, available_from: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              >
                <option value="Immediate">Immediate</option>
                <option value="Within 1 month">Within 1 month</option>
                <option value="Within 3 months">Within 3 months</option>
                <option value="Open to offers">Open to offers</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700">
              Preferred Prefectures
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {meta?.prefectures.map((pref) => {
                const active = profile.preferred_prefectures.includes(pref);
                return (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => togglePrefecture(pref)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                      active
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300"
                    }`}
                  >
                    {pref}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700">
              Preferred Employment Types
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {meta?.employment_types.map((et) => {
                const active = profile.preferred_employment_types.includes(et.value);
                return (
                  <button
                    key={et.value}
                    type="button"
                    onClick={() => toggleEmpType(et.value)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                      active
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300"
                    }`}
                  >
                    {et.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? "Saving Profile..." : "Save Medical Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
