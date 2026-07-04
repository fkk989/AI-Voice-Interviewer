# Frontend Structure

## Stack

| Concern        | Library                     |
| -------------- | --------------------------- |
| Framework      | React 19 + TypeScript       |
| Routing        | react-router-dom v7         |
| Server state   | @tanstack/react-query       |
| Client state   | Zustand (persist)           |
| HTTP           | Axios                       |
| Forms          | react-hook-form + Zod v4    |
| UI             | Tailwind v4 + shadcn/ui     |
| Icons          | lucide-react                |
| Toasts         | sonner                      |
| Face detection | face-api.js                 |
| Speech STT     | react-speech-recognition    |
| Speech TTS     | Browser SpeechSynthesis API |
| Audio          | Web Audio API (mic level)   |

## Env

Copy `.env.example` → `.env`:

```
VITE_API_URL=http://localhost:8080
VITE_WS_URL=ws://localhost:8080/ws
```

---

## Folder Structure

```
src/
├── api/                          # Axios API modules (one file per feature)
│   ├── client.ts                 # Axios instance, auth interceptors, token refresh
│   ├── admin.ts                  # adminApi — stats, users, companies
│   ├── auth.ts                   # authApi — signin, signup, refresh, invite
│   ├── company.ts                # companyApi — CRUD, recruiters, candidates, stats
│   ├── guest.ts                  # guestApi — start, verify, results, convert
│   ├── interview.ts              # interviewApi — start, session, results, my sessions
│   ├── job.ts                    # jobApi — list, get, create, update, delete, toggle
│   ├── proctoring.ts             # proctoringApi — record event, get events
│   └── user.ts                   # userApi — profile, update, OTP, change password
│
├── assets/                       # Static assets (images, svgs)
│
├── components/
│   ├── admin/
│   │   └── AdminStatCard.tsx     # Reusable stat card for admin dashboard
│   ├── auth/
│   │   ├── AuthCard.tsx          # Card wrapper for auth forms
│   │   └── FormField.tsx         # react-hook-form field with label + error
│   ├── common/
│   │   ├── AppPagination.tsx     # Pagination component (replaces shadcn pagination)
│   │   └── AppSelect.tsx         # Native select wrapper (replaces shadcn select)
│   ├── company/
│   │   ├── CompanyStatCard.tsx   # Stat card for company dashboard
│   │   └── CompanySwitcher.tsx   # Dropdown to switch between companies (AppSelect)
│   ├── dashboard/
│   │   ├── AdminDashboard.tsx    # Platform stats + quick links (admin role)
│   │   ├── CandidateDashboard.tsx # Interview history + browse jobs CTA (candidate)
│   │   └── CompanyDashboard.tsx  # Company stats + switcher (company_admin/recruiter)
│   ├── interview/
│   │   ├── CandidateResponse.tsx # Candidate answer display in transcript
│   │   ├── Controls.tsx          # Mic toggle + end call buttons
│   │   ├── InterviewHistoryCard.tsx   # Single session card for history list
│   │   ├── InterviewHistoryEmpty.tsx  # Empty state for interview history
│   │   ├── InterviewHistoryTable.tsx  # Table view of past sessions
│   │   ├── InterviewResults.tsx  # Shared results display (scores, strengths, recs)
│   │   ├── InterviewStatusBadge.tsx   # Badge component for session status
│   │   ├── ProctoringOverlay.tsx # Webcam feed + violation warnings overlay
│   │   ├── ProctoringWarning.tsx # Single violation warning row
│   │   ├── SessionHeader.tsx     # AI name + countdown timer header
│   │   ├── Transcript.tsx        # Scrollable chat-like transcript panel
│   │   ├── TranscriptMessage.tsx # Single AI/candidate message bubble
│   │   └── VoiceOrb.tsx          # Animated orb reacting to mic level
│   ├── jobs/
│   │   ├── JobCard.tsx           # Job listing card (public jobs list)
│   │   ├── JobFilters.tsx        # Difficulty + experience level filter bar
│   │   ├── JobForm.tsx           # Shared create/edit job form
│   │   └── JobsManageTable.tsx   # Table with edit/delete/toggle actions
│   ├── layout/
│   │   ├── AppLayout.tsx         # Main shell — Navbar + Sidebar + Outlet (all roles)
│   │   ├── AuthLayout.tsx        # Minimal layout for auth pages (logo only)
│   │   ├── Navbar.tsx            # Top bar — variant: public/dashboard/minimal
│   │   ├── PageLoader.tsx        # Full-page centered spinner
│   │   ├── RootLayout.tsx        # Root wrapper — Outlet + Toaster
│   │   └── SideBar.tsx           # Role-filtered nav, mobile drawer + desktop static
│   ├── profile/
│   │   ├── ProfileField.tsx      # Label + value display for profile info
│   │   └── ResumeSection.tsx     # Resume URL + extractedResumeData display
│   └── ui/                       # shadcn/ui primitives (source copied in, editable)
│       ├── badge.tsx
│       ├── button.tsx
│       ├── card.tsx
│       ├── index.ts              # Barrel export
│       ├── input.tsx
│       ├── label.tsx
│       ├── Lable.tsx             # Custom label (used instead of shadcn label)
│       ├── pagination.tsx
│       ├── Spinner.tsx           # Animated loader icon
│       ├── table.tsx
│       └── textarea.tsx
│
├── config/
│   └── env.ts                    # VITE_* env vars with fallbacks
│
├── constants/
│   ├── job.ts                    # DIFFICULTY_LEVELS, EXPERIENCE_LEVELS
│   ├── nav.ts                    # NAV_ITEMS with role filters, PUBLIC_NAV_ITEMS
│   ├── permissions.ts            # Frontend RBAC — permissions map + can() helper
│   ├── roles.ts                  # ROLES enum + Role type
│   └── routes.ts                 # All ROUTES constants
│
├── hooks/                        # React hooks (one file per feature)
│   ├── useAdmin.ts               # Admin queries/mutations (stats, users, companies)
│   ├── useAuth.ts                # signin, signup, signout, invite, guest verify
│   ├── useCompany.ts             # Company queries/mutations + recruiters/candidates
│   ├── useGuest.ts               # Guest start, verify, results, convert
│   ├── useInterview.ts           # Session queries, start, results, candidate history
│   ├── useInterviewSocket.ts     # WS connection — streaming, transcript, STT/TTS bridge
│   ├── useJobs.ts                # Job queries/mutations
│   ├── useMicLevel.ts            # Web Audio API RMS mic level for orb animation
│   ├── useProctoringMonitor.ts   # Tab switch, fullscreen, face detection, gaze estimation
│   ├── useSessionCountdown.ts    # Countdown timer with onExpire callback
│   ├── useSpeechToText.ts        # Browser SpeechRecognition + silence-detection submit
│   ├── useTextToSpeech.ts        # Browser SpeechSynthesis with onEnd callback
│   └── useUser.ts                # Profile, update, OTP, change password
│
├── lib/
│   ├── error.ts                  # getErrorMessage(error) — extracts API error message
│   ├── format.ts                 # formatDate()
│   ├── formatCountdown.ts        # formatCountdown(seconds) → "MM:SS"
│   ├── query-client.ts           # TanStack Query client config
│   ├── utils.ts                  # cn() — clsx + tailwind-merge
│   └── validations/              # Zod schemas + inferred types (one file per feature)
│       ├── auth.schema.ts        # loginSchema, signupCandidateSchema, signupCompanySchema, acceptInviteSchema
│       ├── company.schema.ts     # companySchema, inviteRecruiterSchema
│       ├── guest.schema.ts       # guestStartSchema, guestConvertSchema
│       ├── job.schema.ts         # jobSchema
│       └── user.schema.ts        # updateProfileSchema, requestOtpSchema, changePasswordSchema
│
├── pages/
│   ├── admin/
│   │   ├── AdminCompaniesPage.tsx  # Platform company list — ban/unban
│   │   ├── AdminDashboardPage.tsx  # Platform stats overview
│   │   └── AdminUsersPage.tsx      # User list — ban/unban/delete + role filter
│   ├── auth/
│   │   ├── AcceptInvitePage.tsx    # Recruiter invite accept (verify token + set password)
│   │   ├── LoginPage.tsx
│   │   ├── SignupCandidatePage.tsx
│   │   ├── SignupCompanyPage.tsx
│   │   └── VerifyEmailPage.tsx
│   ├── company/
│   │   ├── CandidatesPage.tsx      # Interview sessions per company (/company/:id/candidates)
│   │   ├── CompanyDashboardPage.tsx # Per-company stats (/company/:id)
│   │   ├── CompanyFormPage.tsx     # Create + edit company (reused via :id presence)
│   │   ├── CompanyListPage.tsx     # All companies owned/belonging to user
│   │   └── RecruitersPage.tsx      # Recruiter list + invite (/company/:id/recruiters)
│   ├── guest/
│   │   ├── GuestConvertPage.tsx    # Set password → become candidate
│   │   ├── GuestResultPage.tsx     # Results via permanent resultsToken
│   │   ├── GuestStartPage.tsx      # Name + email form, passes jobId query param
│   │   └── GuestVerifyPage.tsx     # Magic link verification → redirect to interview
│   ├── interview/
│   │   ├── InterviewHistoryPage.tsx  # Candidate's own session history
│   │   ├── InterviewLobbyPage.tsx    # Mic + camera + fullscreen checks before start
│   │   ├── InterviewPage.tsx         # Live interview — WS + STT + TTS + orb + transcript
│   │   └── InterviewResultsPage.tsx  # Evaluation results with polling
│   ├── job/
│   │   ├── JobDetailPage.tsx
│   │   ├── JobFormPage.tsx
│   │   ├── JobListPage.tsx
│   │   └── JobManagePage.tsx
│   ├── ChangePasswordPage.tsx      # Two-step OTP flow
│   ├── DashboardPage.tsx           # Role-aware dashboard switcher
│   ├── ErrorPage.tsx               # Router errorElement
│   ├── HomePage.tsx                # Public landing page
│   ├── NotFoundPage.tsx
│   └── ProfilePage.tsx             # View/edit profile, role-aware fields
│
├── providers/
│   └── AppProviders.tsx            # QueryClientProvider wrapper
│
├── routes/
│   ├── router.tsx                  # createBrowserRouter — full route tree
│   ├── InterviewRoute.tsx          # Guards: authenticated + candidate/guest role only
│   └── ProtectedRoute.tsx          # Guards: authenticated + optional role whitelist
│
├── stores/
│   └── auth.store.ts               # Zustand — accessToken, user, setAuth, setGuestAuth, clearAuth (persisted)
│
├── types/                          # TypeScript interfaces mirroring backend models
│   ├── admin.ts                    # AdminUser, AdminCompany, AdminStats
│   ├── api.ts                      # ApiResponse<T>, PaginatedResponse<T>
│   ├── auth.ts                     # User, AuthResponse, GuestAuthResponse
│   ├── company.ts                  # Company, CompanySize, CompanyStats
│   ├── guest.ts                    # GuestSession, GuestResults, GuestSessionWithEvaluation
│   ├── interview.ts                # InterviewSession, Evaluation, TranscriptEntry, WS message types
│   ├── job.ts                      # Job, JobDifficulty, ExperienceLevel, JobFilters
│   ├── proctoring.ts               # ProctoringViolationType, ProctoringViolation, ProctoringState
│   └── user.ts                     # User, CandidateProfile, RecruiterProfile, AdminProfile, Profile
│
├── App.css                         # Interview session CSS vars + orb/layout styles
├── App.tsx                         # Root component
├── index.css                       # Tailwind base imports
└── main.tsx                        # React DOM entry point
```

---

## Key Patterns

### API Layer

Each feature has its own `api/<feature>.ts` file exporting a typed API object:

```typescript
export const jobApi = {
  list: (params) =>
    apiClient.get<PaginatedResponse<{ jobs: Job[] }>>("/api/job", { params }),
  get: (id) => apiClient.get<ApiResponse<{ job: Job }>>(`/api/job/${id}`),
};
```

### Response Envelope

All endpoints return a consistent shape:

```typescript
{ success: true, data: T }                          // single resource
{ success: true, data: T[], pagination: {...} }     // paginated list
{ success: true, data: { field1, field2 } }         // named fields
```

Frontend types: `ApiResponse<T>` and `PaginatedResponse<T>`.

### Hooks Pattern

One hook file per feature, wrapping TanStack Query:

```typescript
export function useJob(id: string) {
  return useQuery({
    queryKey: ["job", id],
    queryFn: () => jobApi.get(id),
    select: (res) => res.data.data.job,
    enabled: !!id,
  });
}
```

### Form Pattern

All forms use react-hook-form + zodResolver + custom FormField:

```typescript
const {
  register,
  handleSubmit,
  formState: { errors },
} = useForm<Input>({
  resolver: zodResolver(schema),
});
```

### WebSocket Hook

`useInterviewSocket` manages the WS lifecycle:

- StrictMode-safe (cancelled flag + deferred connect)
- Transcript keyed by backend `questionId` — no UUID generation on frontend
- Stable callback refs via `useRef` — no reconnect churn from prop changes
- `streamingTextMapRef` accumulates per-questionId text for TTS
- `clarificationIdRef` generates UUID per clarification (backend sends no questionId for these)

### Permissions

Frontend RBAC mirrors backend exactly:

```typescript
can(role, "job", "update"); // → true/false, used to conditionally render buttons
```
