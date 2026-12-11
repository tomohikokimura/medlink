import type { Locale } from "@/context/I18nContext";

export function formatSalaryRange(
  min: number | null,
  max: number | null,
  locale: Locale = "ja"
): string {
  if (locale === "ja") {
    const fmtMan = (val: number) => {
      const man = Math.round(val / 10_000);
      return `${man.toLocaleString("ja-JP")}`;
    };

    if (min && max) return `年収 ${fmtMan(min)}万〜${fmtMan(max)}万円`;
    if (min) return `年収 ${fmtMan(min)}万円〜`;
    if (max) return `年収 〜${fmtMan(max)}万円`;
    return "応相談";
  }

  const fmt = (val: number) => {
    if (val >= 1_000_000) {
      const m = val / 1_000_000;
      return `¥${Number.isInteger(m) ? m : m.toFixed(1)}M`;
    }
    return `¥${val.toLocaleString("en-US")}`;
  };

  if (min && max) return `${fmt(min)} – ${fmt(max)} / yr`;
  if (min) return `${fmt(min)}+ / yr`;
  if (max) return `Up to ${fmt(max)} / yr`;
  return "Negotiable";
}

export function formatShortDate(
  iso: string | null | undefined,
  locale: Locale = "ja"
): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (locale === "ja") {
    return date.toLocaleDateString("ja-JP", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(iso: string, locale: Locale = "ja"): string {
  const date = new Date(iso);
  if (locale === "ja") {
    return date.toLocaleString("ja-JP", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatStatusLabel(status: string): string {
  return status
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
