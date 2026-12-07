import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';

import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './components/common/ProtectedRoute';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import JobsPage from './pages/public/JobsPage';
import JobDetailsPage from './pages/public/JobDetailsPage';
import CompaniesPage from './pages/public/CompaniesPage';
import ResourcesPage from './pages/public/ResourcesPage';
import AboutPage from './pages/public/AboutPage';
import NotFoundPage from './pages/public/NotFoundPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

// Student Pages
import StudentOverviewPage from './pages/student/StudentOverviewPage';
import StudentProfilePage from './pages/student/StudentProfilePage';
import StudentSavedJobsPage from './pages/student/StudentSavedJobsPage';
import StudentApplicationsPage from './pages/student/StudentApplicationsPage';
import ResumeAnalyzerPage from './pages/student/ResumeAnalyzerPage';
import SkillGapPage from './pages/student/SkillGapPage';
import CareerAssistantPage from './pages/student/CareerAssistantPage';
import InterviewPrepPage from './pages/student/InterviewPrepPage';
import NotificationsPage from './pages/student/NotificationsPage';
import SettingsPage from './pages/student/SettingsPage';

// Recruiter Pages
import RecruiterOverviewPage from './pages/recruiter/RecruiterOverviewPage';
import RecruiterPostJobPage from './pages/recruiter/RecruiterPostJobPage';
import RecruiterJobsPage from './pages/recruiter/RecruiterJobsPage';
import RecruiterApplicantsPage from './pages/recruiter/RecruiterApplicantsPage';
import RecruiterCandidatesPage from './pages/recruiter/RecruiterCandidatesPage';
import RecruiterCompanyPage from './pages/recruiter/RecruiterCompanyPage';
import RecruiterProfilePage from './pages/recruiter/RecruiterProfilePage';

// Admin Pages
import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminStudentsPage from './pages/admin/AdminStudentsPage';
import AdminRecruitersPage from './pages/admin/AdminRecruitersPage';
import AdminJobsPage from './pages/admin/AdminJobsPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Portal & Auth */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/jobs" element={<JobsPage />} />
                <Route path="/jobs/:id" element={<JobDetailsPage />} />
                <Route path="/companies" element={<CompaniesPage />} />
                <Route path="/resources" element={<ResourcesPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Student Dashboard */}
              <Route
                path="/student"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <DashboardLayout role="student" />
                  </ProtectedRoute>
                }
              >
                <Route index element={<StudentOverviewPage />} />
                <Route path="profile" element={<StudentProfilePage />} />
                <Route path="jobs" element={<JobsPage />} />
                <Route path="saved" element={<StudentSavedJobsPage />} />
                <Route path="applications" element={<StudentApplicationsPage />} />
                <Route path="resume-analyzer" element={<ResumeAnalyzerPage />} />
                <Route path="skill-gap" element={<SkillGapPage />} />
                <Route path="assistant" element={<CareerAssistantPage />} />
                <Route path="interview-prep" element={<InterviewPrepPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              {/* Recruiter Dashboard */}
              <Route
                path="/recruiter"
                element={
                  <ProtectedRoute allowedRoles={['recruiter']}>
                    <DashboardLayout role="recruiter" />
                  </ProtectedRoute>
                }
              >
                <Route index element={<RecruiterOverviewPage />} />
                <Route path="post-job" element={<RecruiterPostJobPage />} />
                <Route path="jobs/edit/:id" element={<RecruiterPostJobPage />} />
                <Route path="jobs" element={<RecruiterJobsPage />} />
                <Route path="applicants" element={<RecruiterApplicantsPage />} />
                <Route path="candidates" element={<RecruiterCandidatesPage />} />
                <Route path="company" element={<RecruiterCompanyPage />} />
                <Route path="profile" element={<RecruiterProfilePage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              {/* Admin Dashboard */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <DashboardLayout role="admin" />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminOverviewPage />} />
                <Route path="students" element={<AdminStudentsPage />} />
                <Route path="recruiters" element={<AdminRecruitersPage />} />
                <Route path="jobs" element={<AdminJobsPage />} />
                <Route path="reports" element={<AdminReportsPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
