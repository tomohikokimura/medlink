import { useI18n } from "@/context/I18nContext";

const STATUS_STYLES: Record<string, string> = {
  published: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  draft: "bg-slate-100 text-slate-600 ring-slate-500/20",
  paused: "bg-amber-50 text-amber-700 ring-amber-600/20",
  closed: "bg-rose-50 text-rose-700 ring-rose-600/20",
  submitted: "bg-sky-50 text-sky-700 ring-sky-600/20",
  reviewing: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  interview: "bg-violet-50 text-violet-700 ring-violet-600/20",
  offer: "bg-amber-50 text-amber-700 ring-amber-600/20",
  hired: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  rejected: "bg-rose-50 text-rose-700 ring-rose-600/20",
  withdrawn: "bg-slate-100 text-slate-600 ring-slate-500/20",
  sent: "bg-amber-50 text-amber-700 ring-amber-600/20",
  accepted: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  declined: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

export function StatusBadge({ status }: { status: string }) {
  const { statusLabel } = useI18n();
  const style = STATUS_STYLES[status] || "bg-slate-100 text-slate-700 ring-slate-500/20";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${style}`}
    >
      {statusLabel(status)}
    </span>
  );
}
