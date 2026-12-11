import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Bookmark,
  Briefcase,
  Building2,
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

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, counts, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-emerald-50 text-emerald-700"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                <Stethoscope className="h-5 w-5" />
              </span>
              <div>
                <span className="text-lg font-bold tracking-tight text-slate-900">MedLink</span>
                <span className="ml-1.5 hidden rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 sm:inline">
                  Medical Jobs
                </span>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              <NavLink to="/jobs" className={navLinkClass}>
                <Search className="h-4 w-4" />
                Find Jobs
              </NavLink>

              {user?.role === "seeker" && (
                <>
                  <NavLink to="/seeker/scouts" className={navLinkClass}>
                    <Sparkles className="h-4 w-4" />
                    Scouts
                    {counts.pending_scouts > 0 && (
                      <span className="rounded-full bg-amber-500 px-1.5 py-0.2 text-xs font-bold text-white">
                        {counts.pending_scouts}
                      </span>
                    )}
                  </NavLink>
                  <NavLink to="/seeker/applications" className={navLinkClass}>
                    <Briefcase className="h-4 w-4" />
                    Applications
                  </NavLink>
                  <NavLink to="/seeker/saved" className={navLinkClass}>
                    <Bookmark className="h-4 w-4" />
                    Saved
                    {counts.saved_jobs > 0 && (
                      <span className="rounded-full bg-slate-200 px-1.5 text-xs font-semibold text-slate-700">
                        {counts.saved_jobs}
                      </span>
                    )}
                  </NavLink>
                  <NavLink to="/seeker/profile" className={navLinkClass}>
                    <UserCircle className="h-4 w-4" />
                    My Resume
                  </NavLink>
                </>
              )}

              {user?.role === "employer" && (
                <>
                  <NavLink to="/employer/dashboard" className={navLinkClass}>
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </NavLink>
                  <NavLink to="/employer/jobs" className={navLinkClass}>
                    <Briefcase className="h-4 w-4" />
                    Postings
                  </NavLink>
                  <NavLink to="/employer/applications" className={navLinkClass}>
                    <Users className="h-4 w-4" />
                    Applicants
                  </NavLink>
                  <NavLink to="/employer/scouts" className={navLinkClass}>
                    <Sparkles className="h-4 w-4" />
                    Scout Talent
                  </NavLink>
                  <NavLink to="/employer/facility" className={navLinkClass}>
                    <Building2 className="h-4 w-4" />
                    Facility
                  </NavLink>
                </>
              )}

              {user && (
                <NavLink to="/messages" className={navLinkClass}>
                  <MessageSquare className="h-4 w-4" />
                  Messages
                  {counts.unread_messages > 0 && (
                    <span className="rounded-full bg-emerald-600 px-1.5 text-xs font-bold text-white">
                      {counts.unread_messages}
                    </span>
                  )}
                </NavLink>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden text-right sm:block">
                  <div className="text-sm font-semibold text-slate-800">{user.full_name}</div>
                  <div className="text-xs text-slate-500">
                    {user.role === "employer" ? user.facility_name || "Medical Facility" : "Medical Professional"}
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile quick nav */}
        {user && (
          <div className="flex gap-1 overflow-x-auto border-t border-slate-100 px-4 py-1.5 md:hidden">
            <NavLink to="/jobs" className={navLinkClass}>
              Jobs
            </NavLink>
            {user.role === "seeker" ? (
              <>
                <NavLink to="/seeker/scouts" className={navLinkClass}>
                  Scouts {counts.pending_scouts > 0 ? `(${counts.pending_scouts})` : ""}
                </NavLink>
                <NavLink to="/seeker/applications" className={navLinkClass}>
                  Apps
                </NavLink>
                <NavLink to="/seeker/saved" className={navLinkClass}>
                  Saved
                </NavLink>
                <NavLink to="/seeker/profile" className={navLinkClass}>
                  Resume
                </NavLink>
              </>
            ) : (
              <>
                <NavLink to="/employer/dashboard" className={navLinkClass}>
                  Dashboard
                </NavLink>
                <NavLink to="/employer/jobs" className={navLinkClass}>
                  Jobs
                </NavLink>
                <NavLink to="/employer/applications" className={navLinkClass}>
                  Applicants
                </NavLink>
                <NavLink to="/employer/scouts" className={navLinkClass}>
                  Scout
                </NavLink>
              </>
            )}
            <NavLink to="/messages" className={navLinkClass}>
              <Mail className="h-3.5 w-3.5" />
              Chat {counts.unread_messages > 0 ? `(${counts.unread_messages})` : ""}
            </NavLink>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-16 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Stethoscope className="h-4 w-4 text-emerald-600" />
            <span className="font-semibold text-slate-700">MedLink</span>
            <span>— Direct Medical & Healthcare Career Matching</span>
          </div>
          <div className="flex gap-5">
            <Link to="/jobs" className="hover:text-emerald-700">
              Browse Jobs
            </Link>
            <Link to="/register" className="hover:text-emerald-700">
              For Medical Facilities
            </Link>
            <Link to="/login" className="hover:text-emerald-700">
              Demo Accounts
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
