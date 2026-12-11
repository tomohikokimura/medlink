import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { I18nProvider, useI18n } from "@/context/I18nContext";
import { LoginPage } from "@/features/auth/LoginPage";
import { RegisterPage } from "@/features/auth/RegisterPage";
import { EmployerApplicationsPage } from "@/features/employer/EmployerApplicationsPage";
import { EmployerDashboardPage } from "@/features/employer/EmployerDashboardPage";
import { EmployerFacilityPage } from "@/features/employer/EmployerFacilityPage";
import { EmployerJobsPage } from "@/features/employer/EmployerJobsPage";
import { EmployerScoutsPage } from "@/features/employer/EmployerScoutsPage";
import { HomePage } from "@/features/home/HomePage";
import { JobDetailPage } from "@/features/jobs/JobDetailPage";
import { JobsPage } from "@/features/jobs/JobsPage";
import { MessagesPage } from "@/features/messages/MessagesPage";
import { SavedJobsPage } from "@/features/seeker/SavedJobsPage";
import { SeekerApplicationsPage } from "@/features/seeker/SeekerApplicationsPage";
import { SeekerProfilePage } from "@/features/seeker/SeekerProfilePage";
import { SeekerScoutsPage } from "@/features/seeker/SeekerScoutsPage";
import type { UserRole } from "@/types/models";

function RequireAuth({
  children,
  role,
}: {
  children: React.ReactNode;
  role?: UserRole;
}) {
  const { user, loading } = useAuth();
  const { t } = useI18n();
  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-slate-500">
        {t("app.loading")}
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <I18nProvider>
      <BrowserRouter>
        <AuthProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/jobs" element={<JobsPage />} />
              <Route path="/jobs/:id" element={<JobDetailPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Seeker Workspace */}
              <Route
                path="/seeker/profile"
                element={
                  <RequireAuth role="seeker">
                    <SeekerProfilePage />
                  </RequireAuth>
                }
              />
              <Route
                path="/seeker/saved"
                element={
                  <RequireAuth role="seeker">
                    <SavedJobsPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/seeker/applications"
                element={
                  <RequireAuth role="seeker">
                    <SeekerApplicationsPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/seeker/scouts"
                element={
                  <RequireAuth role="seeker">
                    <SeekerScoutsPage />
                  </RequireAuth>
                }
              />

              {/* Employer Workspace */}
              <Route
                path="/employer/dashboard"
                element={
                  <RequireAuth role="employer">
                    <EmployerDashboardPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/employer/facility"
                element={
                  <RequireAuth role="employer">
                    <EmployerFacilityPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/employer/jobs"
                element={
                  <RequireAuth role="employer">
                    <EmployerJobsPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/employer/applications"
                element={
                  <RequireAuth role="employer">
                    <EmployerApplicationsPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/employer/scouts"
                element={
                  <RequireAuth role="employer">
                    <EmployerScoutsPage />
                  </RequireAuth>
                }
              />

              {/* Shared Messaging */}
              <Route
                path="/messages"
                element={
                  <RequireAuth>
                    <MessagesPage />
                  </RequireAuth>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </AuthProvider>
      </BrowserRouter>
    </I18nProvider>
  );
}

export default App;
