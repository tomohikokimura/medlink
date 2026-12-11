export function formatSalaryRange(min: number | null, max: number | null): string {
  const fmt = (val: number) => {
    if (val >= 1_000_000) {
      const m = val / 1_000_000;
      return `¥${Number.isInteger(m) ? m : m.toFixed(1)}M`;
    }
    return `¥${val.toLocaleString()}`;
  };

  if (min && max) return `${fmt(min)} – ${fmt(max)} / yr`;
  if (min) return `${fmt(min)}+ / yr`;
  if (max) return `Up to ${fmt(max)} / yr`;
  return "Negotiable";
}

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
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
