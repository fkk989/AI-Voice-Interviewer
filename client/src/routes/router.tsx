import { createBrowserRouter } from "react-router-dom";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { AppLayout } from "@/components/layout/AppLayout";
import { RootLayout } from "@/components/layout/RootLayout";
import { ROUTES } from "@/constants/routes";
import { ErrorPage } from "@/pages/ErrorPage";
import { HomePage } from "@/pages/HomePage";
import { InterviewPage } from "@/pages/interview/InterviewPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { LoginPage } from "@/pages/auth/LoginPage";
import { SignupCandidatePage } from "@/pages/auth/SignupCandidatePage";
import { SignupCompanyPage } from "@/pages/auth/SignupCompanyPage";
import { VerifyEmailPage } from "@/pages/auth/VerifyEmailPage";
import { InterviewRoute } from "@/routes/InterviewRoute";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { JobsListPage } from "@/pages/job/JobListPage";
import { JobFormPage } from "@/pages/job/JobFormPage";
import { JobsManagePage } from "@/pages/job/JobManagePage";

import { JobDetailPage } from "@/pages/job/JobDetailPage";
import { CompanyDashboardPage } from "@/pages/company/CompanyDashboardPage";
import { CompanyFormPage } from "@/pages/company/CompanyFormPage";
import { RecruitersPage } from "@/pages/company/RecruitersPage";
import { CandidatesPage } from "@/pages/company/CandidatesPage";
import { CompanyListPage } from "@/pages/company/CompanyListPage";
import { ChangePasswordPage } from "@/pages/ChangePasswordPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { AcceptInvitePage } from "@/pages/auth/AcceptInvitePage";
import { GuestStartPage } from "@/pages/guest/GuestStartPage";
import { GuestVerifyPage } from "@/pages/guest/GuestVerifyPage";
import { GuestResultsPage } from "@/pages/guest/GuestResultPage";
import { GuestConvertPage } from "@/pages/guest/GuestConvertPage";
import { InterviewResultsPage } from "@/pages/interview/InterviewResultsPage";
import { InterviewLobbyPage } from "@/pages/interview/InterviewLobbyPage";
import { AdminDashboardPage } from "@/pages/admin/AdminDashboardPage";
import { AdminUsersPage } from "@/pages/admin/AdminUsersPage";
import { AdminCompaniesPage } from "@/pages/admin/AdminCompaniesPage";
import { DashboardPage } from "@/pages/DashboardPage";

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    children: [
      { path: ROUTES.HOME, element: <HomePage /> },
      {
        element: <AppLayout />,
        children: [
          { path: ROUTES.JOBS, element: <JobsListPage /> },
          { path: ROUTES.JOB, element: <JobDetailPage /> },
          {
            element: <ProtectedRoute />,
            children: [
              {
                children: [
                  { path: ROUTES.DASHBOARD, element: <DashboardPage /> },
                  { path: ROUTES.ADMIN, element: <AdminDashboardPage /> },
                  { path: ROUTES.ADMIN_USERS, element: <AdminUsersPage /> },
                  { path: ROUTES.ADMIN_COMPANIES, element: <AdminCompaniesPage /> },
                  { path: ROUTES.JOB_CREATE, element: <JobFormPage /> },
                  { path: ROUTES.JOB_EDIT, element: <JobFormPage /> },
                  { path: ROUTES.JOBS_MANAGE, element: <JobsManagePage /> },
                  { path: ROUTES.COMPANY, element: <CompanyListPage /> },
                  { path: ROUTES.COMPANY_CREATE, element: <CompanyFormPage /> },
                  { path: ROUTES.PROFILE, element: <ProfilePage /> },
                  {
                    path: ROUTES.CHANGE_PASSWORD,
                    element: <ChangePasswordPage />,
                  },
                  {
                    path: ROUTES.COMPANY_DETAIL,
                    element: <CompanyDashboardPage />,
                  },
                  {
                    path: ROUTES.COMPANY_SETTINGS,
                    element: <CompanyFormPage />,
                  },
                  {
                    path: ROUTES.COMPANY_RECRUITERS,
                    element: <RecruitersPage />,
                  },
                  {
                    path: ROUTES.COMPANY_CANDIDATES,
                    element: <CandidatesPage />,
                  },
                  { path: ROUTES.GUEST_CONVERT, element: <GuestConvertPage /> },
                  { path: ROUTES.INTERVIEW_RESULTS, element: <InterviewResultsPage /> },

                ],
              },
            ],
          },
        ],
      },

      {
        element: <InterviewRoute />,
        children: [
          { path: ROUTES.INTERVIEW_START, element: <InterviewLobbyPage /> },
          { path: ROUTES.INTERVIEW, element: <InterviewPage /> },
        ],
      },
    ],
  },
  {
    element: <AuthLayout />,
    errorElement: <ErrorPage />,
    children: [
      { path: ROUTES.LOGIN, element: <LoginPage /> },
      { path: ROUTES.SIGNUP_CANDIDATE, element: <SignupCandidatePage /> },
      { path: ROUTES.SIGNUP_COMPANY, element: <SignupCompanyPage /> },
      { path: ROUTES.VERIFY_EMAIL, element: <VerifyEmailPage /> },
      { path: ROUTES.INVITE_ACCEPT, element: <AcceptInvitePage /> },
      { path: ROUTES.GUEST_START, element: <GuestStartPage /> },
      { path: ROUTES.GUEST_VERIFY, element: <GuestVerifyPage /> },
      { path: ROUTES.GUEST_RESULTS, element: <GuestResultsPage /> },
    ],
  },
  { path: ROUTES.NOT_FOUND, element: <NotFoundPage /> },
]);
