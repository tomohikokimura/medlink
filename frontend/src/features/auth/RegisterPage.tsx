import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Building2, UserCircle } from "lucide-react";
import { ApiError } from "@/api/client";
import { useAuth } from "@/context/AuthContext";

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get("role") === "employer" ? "employer" : "seeker";

  const { register, meta } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<"seeker" | "employer">(initialRole);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [primaryOccupationId, setPrimaryOccupationId] = useState("");
  const [facilityName, setFacilityName] = useState("");
  const [facilityType, setFacilityType] = useState("clinic");
  const [prefecture, setPrefecture] = useState("Tokyo");
  const [city, setCity] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await register({
        role,
        full_name: fullName,
        email,
        password,
        primary_occupation_id: primaryOccupationId ? Number(primaryOccupationId) : undefined,
        facility_name: role === "employer" ? facilityName : undefined,
        facility_type: role === "employer" ? facilityType : undefined,
        prefecture: role === "employer" ? prefecture : undefined,
        city: role === "employer" ? city : undefined,
      });
      navigate(user.role === "employer" ? "/employer/dashboard" : "/seeker/profile");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.details.length ? err.details.join(", ") : err.message);
      } else {
        setError("Registration failed");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs">
        <h1 className="text-2xl font-bold text-slate-900">Create your MedLink account</h1>
        <p className="mt-1 text-sm text-slate-600">
          Choose whether you are searching for a medical career or recruiting for a facility.
        </p>

        {/* Role Selector */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole("seeker")}
            className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-4 text-center transition ${
              role === "seeker"
                ? "border-emerald-600 bg-emerald-50/70 text-emerald-900"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
            }`}
          >
            <UserCircle className="h-6 w-6 text-emerald-600" />
            <span className="text-sm font-bold">Medical Professional</span>
            <span className="text-xs text-slate-500">Apply & receive scouts</span>
          </button>

          <button
            type="button"
            onClick={() => setRole("employer")}
            className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-4 text-center transition ${
              role === "employer"
                ? "border-emerald-600 bg-emerald-50/70 text-emerald-900"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
            }`}
          >
            <Building2 className="h-6 w-6 text-slate-800" />
            <span className="text-sm font-bold">Medical Facility</span>
            <span className="text-xs text-slate-500">Post jobs & scout talent</span>
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700">
              {role === "employer" ? "Recruiter / Contact Name" : "Full Name"}
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={role === "employer" ? "Haruka Shimizu" : "Hana Sato"}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {role === "seeker" ? (
            <div>
              <label className="block text-sm font-semibold text-slate-700">
                Primary Medical Profession
              </label>
              <select
                value={primaryOccupationId}
                onChange={(e) => setPrimaryOccupationId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              >
                <option value="">Select your profession (optional)</option>
                {meta?.occupations.map((occ) => (
                  <option key={occ.id} value={occ.id}>
                    {occ.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Medical Facility Details
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700">Facility Name</label>
                <input
                  type="text"
                  required
                  value={facilityName}
                  onChange={(e) => setFacilityName(e.target.value)}
                  placeholder="Shibuya Internal Medicine Clinic"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Facility Type
                  </label>
                  <select
                    value={facilityType}
                    onChange={(e) => setFacilityType(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {meta?.facility_types.map((ft) => (
                      <option key={ft.value} value={ft.value}>
                        {ft.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700">Prefecture</label>
                  <select
                    value={prefecture}
                    onChange={(e) => setPrefecture(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {meta?.prefectures.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700">City / Ward</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Shibuya-ku"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
          >
            {submitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-emerald-700 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
