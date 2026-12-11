import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { api, ApiError } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { useI18n } from "@/context/I18nContext";
import type { Facility } from "@/types/models";

export function EmployerFacilityPage() {
  const { meta, refreshSession } = useAuth();
  const { t } = useI18n();
  const [facility, setFacility] = useState<Facility | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.employer
      .getFacility()
      .then((res) => setFacility(res.facility))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !facility) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedToast(false);
    try {
      const res = await api.employer.updateFacility({
        name: facility.name,
        facility_type: facility.facility_type,
        prefecture: facility.prefecture,
        city: facility.city,
        address_line: facility.address_line,
        nearest_station: facility.nearest_station,
        bed_count:
          facility.bed_count !== null && facility.bed_count !== undefined
            ? Number(facility.bed_count)
            : null,
        staff_count: facility.staff_count ? Number(facility.staff_count) : null,
        website_url: facility.website_url,
        description: facility.description,
      });
      setFacility(res.facility);
      setSavedToast(true);
      await refreshSession();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("employerFacility.saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-extrabold text-slate-900">{t("employerFacility.title")}</h1>
      <p className="mt-1 text-sm text-slate-600">{t("employerFacility.subtitle")}</p>

      {savedToast && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          {t("employerFacility.savedToast")}
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
      >
        <div>
          <label className="block text-sm font-semibold text-slate-700">
            {t("employerFacility.name")}
          </label>
          <input
            type="text"
            required
            value={facility.name}
            onChange={(e) => setFacility({ ...facility, name: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-slate-700">
              {t("employerFacility.facilityType")}
            </label>
            <select
              value={facility.facility_type}
              onChange={(e) => setFacility({ ...facility, facility_type: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            >
              {meta?.facility_types.map((ft) => (
                <option key={ft.value} value={ft.value}>
                  {ft.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700">
              {t("employerFacility.prefecture")}
            </label>
            <select
              value={facility.prefecture}
              onChange={(e) => setFacility({ ...facility, prefecture: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            >
              {meta?.prefectures.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-slate-700">
              {t("employerFacility.city")}
            </label>
            <input
              type="text"
              required
              value={facility.city}
              onChange={(e) => setFacility({ ...facility, city: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700">
              {t("employerFacility.nearestStation")}
            </label>
            <input
              type="text"
              value={facility.nearest_station || ""}
              onChange={(e) => setFacility({ ...facility, nearest_station: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700">
            {t("employerFacility.addressLine")}
          </label>
          <input
            type="text"
            value={facility.address_line || ""}
            onChange={(e) => setFacility({ ...facility, address_line: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-slate-700">
              {t("employerFacility.bedCount")}
            </label>
            <input
              type="number"
              min={0}
              value={facility.bed_count ?? ""}
              onChange={(e) =>
                setFacility({
                  ...facility,
                  bed_count: e.target.value === "" ? null : Number(e.target.value),
                })
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700">
              {t("employerFacility.staffCount")}
            </label>
            <input
              type="number"
              min={1}
              value={facility.staff_count ?? ""}
              onChange={(e) =>
                setFacility({
                  ...facility,
                  staff_count: e.target.value === "" ? null : Number(e.target.value),
                })
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700">
            {t("employerFacility.description")}
          </label>
          <textarea
            rows={4}
            value={facility.description || ""}
            onChange={(e) => setFacility({ ...facility, description: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? t("employerFacility.saving") : t("employerFacility.saveButton")}
          </button>
        </div>
      </form>
    </div>
  );
}
