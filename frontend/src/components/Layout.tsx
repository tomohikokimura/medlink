import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Bookmark,
  Briefcase,
  Building2,
  Globe,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquare,
  Search,
  Sparkles,
  Stethoscope,
  UserCircle,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useI18n } from "@/context/I18nContext";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, counts, logout, switchLocale } = useAuth();
  const { locale, t } = useI18n();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
      isActive
        ? "bg-emerald-50 text-emerald-700"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-5">
            <Link to="/" className="flex shrink-0 items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                <Stethoscope className="h-5 w-5" />
              </span>
              <div>
                <span className="text-lg font-bold tracking-tight text-slate-900">
                  {t("app.brand")}
                </span>
                <span className="ml-1.5 hidden rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-700 sm:inline">
                  {t("app.badge")}
                </span>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              <NavLink to="/jobs" className={navLinkClass}>
                <Search className="h-4 w-4" />
                {t("nav.findJobs")}
              </NavLink>

              {user?.role === "seeker" && (
                <>
                  <NavLink to="/seeker/scouts" className={navLinkClass}>
                    <Sparkles className="h-4 w-4" />
                    {t("nav.scouts")}
                    {counts.pending_scouts > 0 && (
                      <span className="rounded-full bg-amber-500 px-1.5 text-xs font-bold text-white">
                        {counts.pending_scouts}
                      </span>
                    )}
                  </NavLink>
                  <NavLink to="/seeker/applications" className={navLinkClass}>
                    <Briefcase className="h-4 w-4" />
                    {t("nav.applications")}
                  </NavLink>
                  <NavLink to="/seeker/saved" className={navLinkClass}>
                    <Bookmark className="h-4 w-4" />
                    {t("nav.saved")}
                    {counts.saved_jobs > 0 && (
                      <span className="rounded-full bg-slate-200 px-1.5 text-xs font-semibold text-slate-700">
                        {counts.saved_jobs}
                      </span>
                    )}
                  </NavLink>
                  <NavLink to="/seeker/profile" className={navLinkClass}>
                    <UserCircle className="h-4 w-4" />
                    {t("nav.resume")}
                  </NavLink>
                </>
              )}

              {user?.role === "employer" && (
                <>
                  <NavLink to="/employer/dashboard" className={navLinkClass}>
                    <LayoutDashboard className="h-4 w-4" />
                    {t("nav.dashboard")}
                  </NavLink>
                  <NavLink to="/employer/jobs" className={navLinkClass}>
                    <Briefcase className="h-4 w-4" />
                    {t("nav.postings")}
                  </NavLink>
                  <NavLink to="/employer/applications" className={navLinkClass}>
                    <Users className="h-4 w-4" />
                    {t("nav.applicants")}
                  </NavLink>
                  <NavLink to="/employer/scouts" className={navLinkClass}>
                    <Sparkles className="h-4 w-4" />
                    {t("nav.scoutTalent")}
                  </NavLink>
                  <NavLink to="/employer/facility" className={navLinkClass}>
                    <Building2 className="h-4 w-4" />
                    {t("nav.facility")}
                  </NavLink>
                </>
              )}

              {user && (
                <NavLink to="/messages" className={navLinkClass}>
                  <MessageSquare className="h-4 w-4" />
                  {t("nav.messages")}
                  {counts.unread_messages > 0 && (
                    <span className="rounded-full bg-emerald-600 px-1.5 text-xs font-bold text-white">
                      {counts.unread_messages}
                    </span>
                  )}
                </NavLink>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Locale Switcher (JA Primary / EN) */}
            <div
              className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold"
              role="group"
              aria-label="Language switcher"
            >
              <Globe className="mx-1.5 h-3.5 w-3.5 text-slate-400" />
              <button
                type="button"
                onClick={() => switchLocale("ja")}
                className={`rounded-md px-2 py-1 transition ${
                  locale === "ja"
                    ? "bg-emerald-600 text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                日本語
              </button>
              <button
                type="button"
                onClick={() => switchLocale("en")}
                className={`rounded-md px-2 py-1 transition ${
                  locale === "en"
                    ? "bg-emerald-600 text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                EN
              </button>
            </div>

            {user ? (
              <div className="flex items-center gap-2.5">
                <div className="hidden text-right lg:block">
                  <div className="text-sm font-semibold text-slate-800">{user.full_name}</div>
                  <div className="text-xs text-slate-500">
                    {user.role === "employer"
                      ? user.facility_name || t("nav.employerRole")
                      : t("nav.seekerRole")}
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">{t("nav.signOut")}</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  {t("nav.signIn")}
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
                >
                  {t("nav.getStarted")}
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile quick nav */}
        {user && (
          <div className="flex gap-1 overflow-x-auto border-t border-slate-100 px-4 py-1.5 md:hidden">
            <NavLink to="/jobs" className={navLinkClass}>
              {t("nav.mobileJobs")}
            </NavLink>
            {user.role === "seeker" ? (
              <>
                <NavLink to="/seeker/scouts" className={navLinkClass}>
                  {t("nav.scouts")} {counts.pending_scouts > 0 ? `(${counts.pending_scouts})` : ""}
                </NavLink>
                <NavLink to="/seeker/applications" className={navLinkClass}>
                  {t("nav.mobileApps")}
                </NavLink>
                <NavLink to="/seeker/saved" className={navLinkClass}>
                  {t("nav.mobileSaved")}
                </NavLink>
                <NavLink to="/seeker/profile" className={navLinkClass}>
                  {t("nav.mobileResume")}
                </NavLink>
              </>
            ) : (
              <>
                <NavLink to="/employer/dashboard" className={navLinkClass}>
                  {t("nav.dashboard")}
                </NavLink>
                <NavLink to="/employer/jobs" className={navLinkClass}>
                  {t("nav.postings")}
                </NavLink>
                <NavLink to="/employer/applications" className={navLinkClass}>
                  {t("nav.applicants")}
                </NavLink>
                <NavLink to="/employer/scouts" className={navLinkClass}>
                  {t("nav.scoutTalent")}
                </NavLink>
              </>
            )}
            <NavLink to="/messages" className={navLinkClass}>
              <Mail className="h-3.5 w-3.5" />
              {t("nav.mobileChat")} {counts.unread_messages > 0 ? `(${counts.unread_messages})` : ""}
            </NavLink>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-16 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Stethoscope className="h-4 w-4 text-emerald-600" />
            <span className="font-semibold text-slate-700">{t("app.brand")}</span>
            <span>— {t("app.footerTagline")}</span>
          </div>
          <div className="flex gap-5">
            <Link to="/jobs" className="hover:text-emerald-700">
              {t("nav.findJobs")}
            </Link>
            <Link to="/register?role=employer" className="hover:text-emerald-700">
              {t("nav.forFacilities")}
            </Link>
            <Link to="/login" className="hover:text-emerald-700">
              {t("nav.demoAccounts")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
