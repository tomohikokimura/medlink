import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { setApiLocale } from "@/api/client";
import { en } from "@/i18n/en";
import { ja, type Messages } from "@/i18n/ja";

export type Locale = "ja" | "en";

const STORAGE_KEY = "medlink_locale";
const DICTIONARIES: Record<Locale, Messages> = { ja, en };

export function normalizeLocale(raw: string | null | undefined): Locale {
  const code = (raw || "").trim().toLowerCase().split(/[-_]/)[0];
  if (code === "en") return "en";
  return "ja";
}

function getInitialLocale(): Locale {
  if (typeof window === "undefined") return "ja";
  try {
    const storage = window.localStorage;
    if (storage && typeof storage.getItem === "function") {
      const stored = storage.getItem(STORAGE_KEY);
      if (stored) return normalizeLocale(stored);
    }
  } catch {
    // Ignore storage access restrictions
  }
  return "ja";
}

function resolvePath(obj: unknown, path: string): string {
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (current && typeof current === "object" && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return path;
    }
  }
  return typeof current === "string" ? current : path;
}

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) =>
    vars[key] !== undefined ? String(vars[key]) : `{{${key}}}`
  );
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  statusLabel: (status: string) => string;
  categoryLabel: (category: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    const initial = getInitialLocale();
    setApiLocale(initial);
    return initial;
  });

  const setLocale = useCallback((next: Locale) => {
    const normalized = normalizeLocale(next);
    setApiLocale(normalized);
    setLocaleState(normalized);
    if (typeof window !== "undefined") {
      try {
        if (window.localStorage && typeof window.localStorage.setItem === "function") {
          window.localStorage.setItem(STORAGE_KEY, normalized);
        }
      } catch {
        // Ignore storage access restrictions
      }
    }
  }, []);

  useEffect(() => {
    setApiLocale(locale);
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
      document.title = DICTIONARIES[locale].app.title;
    }
  }, [locale]);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      const value = resolvePath(DICTIONARIES[locale], key);
      return interpolate(value, vars);
    },
    [locale]
  );

  const statusLabel = useCallback(
    (status: string) => {
      const key = `statuses.${status}`;
      const translated = resolvePath(DICTIONARIES[locale], key);
      if (translated !== key) return translated;
      return status
        .split("_")
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
        .join(" ");
    },
    [locale]
  );

  const categoryLabel = useCallback(
    (category: string) => {
      const key = `categories.${category}`;
      const translated = resolvePath(DICTIONARIES[locale], key);
      return translated !== key ? translated : category.replace("_", " ");
    },
    [locale]
  );

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, statusLabel, categoryLabel }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
