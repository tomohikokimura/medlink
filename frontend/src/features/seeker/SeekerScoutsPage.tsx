import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Check, MessageSquare, Sparkles, X } from "lucide-react";
import { api } from "@/api/client";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { useI18n } from "@/context/I18nContext";
import type { Scout } from "@/types/models";
import { formatSalaryRange, formatShortDate } from "@/utils/format";

export function SeekerScoutsPage() {
  const { refreshSession } = useAuth();
  const { locale, t } = useI18n();
  const navigate = useNavigate();

  const [scouts, setScouts] = useState<Scout[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState<Record<number, string>>({});
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    api.seeker
      .listScouts()
      .then((res) => setScouts(res.scouts))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [locale]);

  const handleAccept = async (scout: Scout) => {
    setBusyId(scout.id);
    try {
      const res = await api.seeker.acceptScout(
        scout.id,
        replyText[scout.id] || t("seekerScouts.defaultReply")
      );
      setScouts((prev) => prev.map((s) => (s.id === scout.id ? res.scout : s)));
      await refreshSession();
      navigate(`/messages?conversation=${res.conversation_id}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleDecline = async (scout: Scout) => {
    setBusyId(scout.id);
    try {
      const res = await api.seeker.declineScout(scout.id);
      setScouts((prev) => prev.map((s) => (s.id === scout.id ? res.scout : s)));
      await refreshSession();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex items-center gap-2">
        <Sparkles className="h-6 w-6 text-amber-500" />
        <h1 className="text-2xl font-extrabold text-slate-900">{t("seekerScouts.title")}</h1>
      </div>
      <p className="mt-1 text-sm text-slate-600">{t("seekerScouts.subtitle")}</p>

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-2xl bg-slate-200" />
      ) : scouts.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 text-base font-semibold text-slate-800">
            {t("seekerScouts.emptyTitle")}
          </p>
          <p className="mt-1 text-sm text-slate-500">{t("seekerScouts.emptySubtitle")}</p>
          <Link
            to="/seeker/profile"
            className="mt-4 inline-block rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            {t("seekerScouts.updateProfile")}
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {scouts.map((scout) => (
            <article
              key={scout.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StatusBadge status={scout.status} />
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-slate-900">
                    <Building2 className="h-4 w-4 text-emerald-600" />
                    {scout.facility.name}
                  </span>
                  <span className="text-xs text-slate-500">
                    ({scout.facility.facility_type_label})
                  </span>
                </div>
                <span className="text-xs text-slate-400">
                  {t("seekerScouts.receivedDate", {
                    date: formatShortDate(scout.created_at, locale),
                  })}
                </span>
              </div>

              <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
                <div className="text-xs font-bold tracking-wide text-emerald-700">
                  {t("seekerScouts.invitedRole")}
                </div>
                <Link
                  to={`/jobs/${scout.job_posting.id}`}
                  className="mt-1 block text-base font-bold text-slate-900 hover:text-emerald-700"
                >
                  {scout.job_posting.title}
                </Link>
                <div className="mt-1 text-xs text-slate-600">
                  {scout.job_posting.occupation_name} • {scout.job_posting.employment_type_label} •{" "}
                  {scout.job_posting.prefecture_label || scout.job_posting.prefecture}{" "}
                  {scout.job_posting.city} •{" "}
                  <strong className="text-emerald-700">
                    {formatSalaryRange(
                      scout.job_posting.salary_min,
                      scout.job_posting.salary_max,
                      locale
                    )}
                  </strong>
                </div>
              </div>

              <blockquote className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                「{scout.message}」
              </blockquote>

              {scout.status === "sent" ? (
                <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                  <textarea
                    rows={2}
                    value={replyText[scout.id] || ""}
                    onChange={(e) => setReplyText({ ...replyText, [scout.id]: e.target.value })}
                    placeholder={t("seekerScouts.replyPlaceholder")}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busyId === scout.id}
                      onClick={() => handleAccept(scout)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <Check className="h-4 w-4" />
                      {t("seekerScouts.acceptButton")}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === scout.id}
                      onClick={() => handleDecline(scout)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
                    >
                      <X className="h-4 w-4" />
                      {t("seekerScouts.declineButton")}
                    </button>
                  </div>
                </div>
              ) : scout.conversation_id ? (
                <div className="mt-4 flex justify-end">
                  <Link
                    to={`/messages?conversation=${scout.conversation_id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    <MessageSquare className="h-4 w-4" />
                    {t("seekerScouts.openChat")}
                  </Link>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
