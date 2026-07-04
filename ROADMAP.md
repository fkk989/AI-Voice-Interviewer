# AI Voice Interviewer — Frontend Roadmap & Guidelines

> Paste this file into any new chat to resume work with full context.

---

## ✅ Phase 0 — Foundation (DONE)

- [x] Auth pages: Login, Signup (Candidate), Signup (Company), Verify Email
- [x] Zod + react-hook-form setup
- [x] Reusable: `AuthCard`, `FormField`, `Label`
- [x] `useAuth` hooks: signin, signupCandidate, signupCompany, signout
- [x] HomePage updated (auth-aware)
- [x] Router updated with auth routes

---

## ✅ Phase 1 — Layout & Navigation (DONE)

- [x] `Navbar` (variant-based: public/dashboard/minimal, role-aware)
- [x] `Sidebar` (role-based nav items, mobile drawer + desktop static column, public fallback for guests)
- [x] `AppLayout` (sidebar + navbar shell — one adaptive shell for guest + authenticated)
- [x] `ProtectedRoute` (role-based access via `roles` prop)
- [x] Toast system (`sonner`, mounted in `RootLayout`)
- [x] `ErrorPage` (router `errorElement`)
- [x] `PageLoader`, `Spinner`

## ✅ Phase 2 — Jobs Module (DONE)

- [x] `JobsListPage` (public, paginated, filters: difficulty/experience)
- [x] `JobDetailPage` (public + role-aware actions: edit/delete/toggle/apply)
- [x] `JobFormPage` (create/edit via shared `JobForm`, react-hook-form + zod)
- [x] `JobsManagePage` (shadcn table, toggle active, edit, delete)
- [x] `useJobs` hooks (list, detail, create, update, delete, toggle)
- [x] `job.schema.ts` (zod)
- [x] `permissions.ts` ported to frontend (mirrors backend `can(role, resource, action)`)

## ✅ Phase 3 — Company Module (DONE)

- [x] Multi-company support (URL-param based `/company/:id/...`)
- [x] `CompanyListPage`, `CompanyDashboardPage`, `CompanyFormPage`
- [x] `RecruitersPage`, `CandidatesPage`
- [x] `CompanySwitcher` component
- [x] `useCompany` hooks (list, detail, stats, create, update, invite, recruiters, removeRecruiter, candidates)

## ✅ Phase 4 — Candidate / User Module (DONE)

- [x] `ProfilePage`, `ResumeSection`, `ChangePasswordPage`
- [x] `useUser` hooks (profile, updateProfile, requestOtp, changePassword)
- [x] `GET /api/interview/my` backend endpoint added
- [x] `InterviewHistoryPage` with status filter
- [x] `useMyInterviews` + `useCandidateInterviews`

## ✅ Phase 5 — Guest Flow (DONE)

- [x] `GuestStartPage`, `GuestVerifyPage`, `GuestResultsPage`, `GuestConvertPage`
- [x] `AcceptInvitePage` (recruiter invite flow)
- [x] Guest job continuity via URL query param (cross-device safe)
- [x] Shared `InterviewResults` component (guest + candidate)
- [x] `useGuest` hooks
- [x] `acceptInvite` generates tokens + sets cookie for both new/existing recruiters

## ✅ Phase 6 — Interview Experience (DONE)

- [x] `InterviewLobbyPage` — mic + camera permission check, fullscreen enforcement, all 3 required before start
- [x] `useInterviewSocket` — StrictMode-safe, sentence streaming, `onAiTextFinalized`, questionId-keyed transcript
- [x] `InterviewPage` — WS + STT + TTS + mic level + countdown + transcript panel
- [x] `useSpeechToText` — silence-detection auto-submit (4s), `submitNow()`
- [x] `useTextToSpeech` — browser SpeechSynthesis (`rate: 0.85`), `onEnd` triggers STT
- [x] `useMicLevel`, `useSessionCountdown`
- [x] `SessionHeader`, `VoiceOrb`, `Controls`, `Transcript`, `TranscriptMessage` — all Tailwind
- [x] `InterviewResultsPage` — polls every 3s while PENDING, shared `InterviewResults` component
- [x] Reconnection handling — PAUSED/ONGOING session reattach, re-streams last AI message
- [x] Backend questionId in all WS payloads — transcript keyed by backend questionId
- [x] LLM optimization — removed redundant second Gemini call in `evaluateAndGenerateNext`
- [x] WS payload fixes — error `{ error }`, permissive `question_end`, clarificationIdRef
- [x] Backend WS fix — sessionId passed directly from `wsServer.ts` to `onClientConnect`
- [x] PAUSED session status — disconnect sets PAUSED, reconnect resumes from last question
- [x] ⚠️ Known gap: transcript not rehydrated on reconnect (tracked below as Phase 9 item)

## ✅ Phase 7 — Admin Module (DONE)

- [x] `AdminDashboardPage` (platform stats)
- [x] `AdminUsersPage` (list, ban/unban, delete, role filter)
- [x] `AdminCompaniesPage` (list, ban/unban, active filter)
- [x] `useAdmin` hooks (stats, users, userById, deleteUser, toggleUserBan, companies, toggleCompanyBan)

## ✅ Proctoring (DONE — built during Phase 6/8)

- [x] `useProctoringMonitor` — tab switch, window blur, fullscreen exit, copy/paste, face detection, gaze estimation
- [x] `face-api.js` TinyFaceDetector + FaceLandmark68Tiny — runs entirely client-side
- [x] `ProctoringOverlay`, `ProctoringWarning` components
- [x] `InterviewLobbyPage` — camera permission + fullscreen are hard requirements before start
- [x] Backend: `ProctoringEvent` model, `ProctoringService`, `ProctoringController`, `/api/proctoring/:id/event` POST + GET
- [x] Violations fire-and-forget to backend without blocking interview flow

---

## 🔜 Phase 8 — Polish & Hardening (IN PROGRESS)

- [x] Real role-aware `DashboardPage` (candidate / company_admin+recruiter / admin)
- [x] `CompanyDashboard` with company switcher (local state, defaults to first company)
- [ ] Loading skeletons across pages
- [ ] Empty states for all list/table pages
- [ ] Error handling consistency pass (all API errors surface correctly)
- [ ] Mobile responsive pass

---

## 🔜 Phase 9 — Interview Continuity & Completion (NEW)

### 9a — Interview Completion UX

- [ ] Good ending message when interview completes — don't abruptly end, show a proper completion screen with summary, thank-you message, and CTA to request/view results
- [ ] Wire `POST /api/interview/:id/request-results` on completion so candidate can trigger evaluation from the completion screen
- [ ] Poll `GET /api/interview/:id/results` on completion screen and redirect to results page when EVALUATED

### 9b — Countdown & Time Tracking

- [ ] Save `timeSpentSeconds` on `InterviewSession` model — backend tracks actual time spent, not just `startedAt`
- [ ] On PAUSED session reconnect, backend returns `timeSpentSeconds` so frontend countdown resumes from remaining time (not full duration)
- [ ] Add `PAUSED` window enforcement — if session stays PAUSED > 10 minutes (configurable), mark as ABANDONED (`server_crash` exempt from cooldown, `candidate_disconnect`/timeout counts)
- [ ] Frontend `useSessionCountdown` — accept `remainingSeconds` param instead of always starting from full `durationMinutes`

### 9c — Interview Transcript Rehydration on Reconnect

- [ ] New backend endpoint: `GET /api/interview/:id/messages` — returns paginated `InterviewMessageModel` history (AI + candidate messages) for a session
- [ ] On `InterviewPage` mount, if session status is PAUSED/ONGOING, fetch message history and hydrate `transcript` state before WS connects
- [ ] Play last AI message via TTS (synthetic voice) after reconnect so candidate knows where they left off — instead of just re-streaming text, actually speak it

### 9d — Candidate Context on Results (Company Admin)

- [ ] Add candidate profile context panel on `InterviewResultsPage` for company_admin/recruiter view — name, email, resume link, interview count, `extractedResumeData` (skills, experience, projects)
- [ ] New backend endpoint or extend existing: `GET /api/interview/:id/results` to also return `candidateProfile` when requested by company_admin/recruiter
- [ ] `CandidateContextPanel` component — sits alongside `InterviewResults` scores, shows candidate background for informed hiring decision

---

## 🔜 Phase 10 — v2 Architecture (FUTURE)

- [ ] Turborepo monorepo migration — `packages/shared` for types, Zod schemas, permissions, constants across backend + frontend
- [ ] Decouple WebSocket server → `apps/ws` as standalone service for independent horizontal scaling
- [ ] Valkey pub-sub for multi-node WS session state sharing
- [ ] Replace browser STT with `faster-whisper-server` (OpenAI-compatible, self-hosted)
- [ ] Replace browser TTS with `kokoro-fastapi` (OpenAI-compatible, self-hosted)
- [ ] Resume file upload (S3/Cloudinary — needs backend multipart endpoint)
- [ ] LangGraph `streamEvents()` instead of `graph.invoke()` — stream to client mid-graph execution for sub-500ms first token latency
- [ ] RAG on candidate resume — feed `extractedResumeData` into interview context for personalized questions

---

# 📐 Guidelines (apply to ALL future work)

### Rules of engagement

1. Code must be **properly structured** — feature-based folders, clear file naming.
2. Code must be **modular** — split logic (hooks/services) from UI (components/pages).
3. Code must be **reusable** — shared UI in `components/ui`, shared logic in `hooks`/`lib`.
4. Use **Tailwind** + existing UI primitives (`Button`, `Input`, `Label`, extend as needed with Radix).
5. **No unnecessary explanation** — just code, unless explicitly asked.

### Theme

- Dark mode only. Background: `#06050d`.
- Accent: violet (`violet-400`/`violet-500`) for links, focus rings, primary actions.
- Borders: `border-white/10`, surfaces: `bg-white/3` or `bg-white/5` (NOT `bg-white/[0.03]`).
- Text: `text-white`, muted: `text-white/50`–`text-white/60`.
- Status colors: success `emerald-400`, error `red-400`/`red-500`.
- Gradients: use `bg-linear-to-r` not `bg-gradient-to-r` (Tailwind v4).

### Component library

- shadcn/ui components added via `npx shadcn@latest add <name>` — currently have: button, input, select, pagination (`AppPagination` at `@/components/common/AppPagination`), table, badge, card, textarea.
- Custom `Label` and `AppSelect` (`components/common/AppSelect.tsx`) — do NOT use shadcn label/select.
- No shadcn form component — use `react-hook-form` + `zodResolver` + custom `FormField` (`components/auth/FormField.tsx`).
- Zod: use `z.email()` not `z.string().email()` (v4 API).

### Folder conventions

- `pages/<feature>/XPage.tsx` — route-level components.
- `components/<feature>/` — feature-specific components.
- `components/ui/` — generic primitives.
- `hooks/use<Feature>.ts` — react-query mutations/queries per feature.
- `lib/validations/<feature>.schema.ts` — zod schemas + inferred types.
- `api/<feature>.ts` — axios calls per feature.
- `types/` — shared TS interfaces (mirror backend models).

### Patterns to reuse

- Forms: `react-hook-form` + `zodResolver` + `<FormField />`.
- Server state: `@tanstack/react-query` (`useMutation`/`useQuery`), one hook file per feature.
- Auth/session state: `zustand` (`auth.store.ts`) — don't duplicate elsewhere.
- Errors: `getErrorMessage(error)` from `lib/error.ts`.
- WS callbacks: always pass via `useRef` to avoid stale closures and reconnect churn.

### Roles reference (`constants/role.ts`)

`admin`, `company_admin`, `recruiter`, `candidate`, `guest`

### Session continuity

- When token budget runs low, request a roadmap status update and paste the updated file into the next chat.
