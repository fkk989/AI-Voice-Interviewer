# AI Voice Interviewer — Backend API Reference

## Stack

- Node.js + Express + TypeScript
- MongoDB + Mongoose (with typed interfaces)
- Valkey (Redis-compatible) — rate limiting, caching, BullMQ queues
- BullMQ — background job processing (email queue, interview queue)
- LangGraph + Gemini — AI interview orchestration
- WebSocket (ws library) — real-time interview flow
- JWT — access token (15m) + refresh token (7d, httpOnly cookie)
- Resend — email delivery
- Zod — request validation
- face-api.js — client-side proctoring (tab switch, fullscreen, face/gaze detection)

## Roles

```
admin          → platform team, god mode
company_admin  → owns companies, manages recruiters
recruiter      → assigned to companies via invite, posts jobs
candidate      → registers, takes interviews
guest          → no account, takes interview via magic link
```

## Permissions (centralized in permissions.ts)

```
admin         → full access to everything
company_admin → create/read/update/delete company, job, read candidate/interview
recruiter     → read company, create/read/update job, read candidate/interview
candidate     → read job, create/read interview
guest         → read job, create/read interview
```

---

## Ops Endpoints

### GET /health

Public. Liveness check.

Response: `{ success: true, message: "Server running fine" }`

### GET /admin/queues

Bull Board UI for queue monitoring. Protected by basic auth (`BULL_BOARD_PASSWORD` env var).

---

## Response Contract

All REST responses follow a consistent shape:

```json
// Success — single resource
{ "success": true, "data": { "user": {...} } }

// Success — paginated list
{ "success": true, "data": { "users": [...] }, "pagination": { "total", "page", "limit", "totalPages" } }

// Success — named fields
{ "success": true, "data": { "totalUsers": 10, "totalCompanies": 3 } }

// Error
{ "success": false, "code": "TOKEN_EXPIRED", "message": "..." }

// Validation
{ "success": false, "code": "VALIDATION_ERROR", "errors": [{ "field", "message" }] }
```

**Auth pattern for frontend:**

- Store `accessToken` in memory (Zustand store)
- Send `Authorization: Bearer <accessToken>` on protected routes
- Send `credentials: 'include'` on all requests — refresh token lives in httpOnly cookie
- On `401` with `TOKEN_EXPIRED` → `POST /api/auth/refresh` → retry

CORS is configured for `http://localhost:5173` with `credentials: true`.

---

## Auth Routes — /api/auth

### POST /api/auth/signup/candidate

Creates a candidate account.

Input: `{ name, email, password }`

Flow: hash password → create User (role: candidate) → create CandidateProfile → send verification email via queue

### POST /api/auth/signup/company

Creates a company_admin account.

Input: `{ name, email, password }`

Flow: hash password → create User (role: company_admin) → create AdminProfile → send verification email via queue

Note: Company is created separately via `POST /api/company` after login.

### POST /api/auth/signin

Authenticates a user.

Input: `{ email, password }`

Flow: find user → verify password → check isVerified → generate accessToken (15m JWT) + refreshToken (7d JWT) → store refreshToken on User → set refreshToken as httpOnly cookie

Response: `{ success, data: { accessToken, user: { id, email, role } } }`

### GET /api/auth/verify-email?token=xxx

Verifies email after signup.

Flow: find VerificationToken → mark User.isVerified = true → delete token (MongoDB TTL also auto-deletes expired)

### POST /api/auth/resend-verification

Resends verification email.

Input: `{ email }`

### POST /api/auth/refresh

Rotates refresh token.

Input: refreshToken via httpOnly cookie

Flow: verify JWT → find user → compare stored refreshToken → generate new accessToken + refreshToken → update DB → set new cookie

Response: `{ success, data: { accessToken, user } }`

### POST /api/auth/signout

Signs out user.

Input: refreshToken via httpOnly cookie

### GET /api/auth/invite/verify/:token

Verifies an invite token before accepting.

Response: `{ success, data: { email, companyName } }`

### POST /api/auth/invite/accept

Accepts a recruiter invite.

Input: `{ token, name?, password? }`

Flow: find InviteToken → if new user: create User (role: recruiter, isVerified: true) + RecruiterProfile → if existing recruiter: add companyId to their profile → delete token → generate accessToken + refreshToken → set cookie

Response: `{ success, data: { accessToken, user } }`

---

## User Routes — /api/user

All routes require: `Authorization: Bearer <accessToken>`

### GET /api/user/profile

Returns the authenticated user's profile.

### PATCH /api/user/profile

Updates profile fields allowed for the user's role.

Input: `{ name?, resumeUrl?, company? }` (filtered by role via permissions.ts)

### POST /api/user/password/request-otp

Requests OTP to change password.

Input: `{ currentPassword }`

### PATCH /api/user/password

Changes password after OTP verification.

Input: `{ otp, newPassword }`

---

## Job Routes — /api/job

### GET /api/job

Public. Returns paginated jobs.

Input (query): `{ page?, limit?, experienceLevel?, difficulty?, isActive? }`

### GET /api/job/:id

Public. Returns single job.

### POST /api/job

Requires: admin | company_admin | recruiter

Input: `{ title, description, role, difficulty, experienceLevel, companyId, interviewDurationMinutes?, maxQuestions?, topicsToCover?, mustAskTopics?, systemPrompt? }`

### PATCH /api/job/:id

Requires: admin | company_admin | recruiter

### DELETE /api/job/:id

Requires: admin | company_admin

### PATCH /api/job/:id/toggle-active

Requires: admin | company_admin | recruiter

---

## Platform Admin Routes — /api/admin

All routes require: admin role

### GET /api/admin/stats

Response: `{ success, data: { totalUsers, totalCompanies, totalJobs, usersByRole } }`

### GET /api/admin/users

Input (query): `{ page?, limit?, role? }`

### GET /api/admin/users/:id

Returns single user (excludes passwordHash, refreshToken).

### DELETE /api/admin/users/:id

Blocks deleting admin accounts.

### PATCH /api/admin/users/:id/ban

Toggles user ban status. Blocks banning admin accounts.

### GET /api/admin/companies

Input (query): `{ page?, limit?, isActive? }`

### GET /api/admin/companies/:id

Returns company detail + job count.

### PATCH /api/admin/companies/:id/ban

Toggles company isActive status.

---

## Company Routes — /api/company

All routes require authentication.

### GET /api/company

Requires: company_admin | recruiter

Returns companies the user owns or belongs to.

### POST /api/company

Requires: company_admin

Input: `{ name, website?, logo?, industry?, size? }`

### GET /api/company/:id

Requires: company_admin | recruiter

### PATCH /api/company/:id

Requires: company_admin

### POST /api/company/:id/invite

Requires: company_admin

Input: `{ email }`

### GET /api/company/:id/recruiters

Requires: company_admin | recruiter

### DELETE /api/company/:id/recruiters/:rid

Requires: company_admin

### GET /api/company/:id/candidates

Requires: company_admin | recruiter

Returns interview sessions for all jobs belonging to this company.

### GET /api/company/:id/stats

Requires: company_admin | recruiter

Response: `{ success, data: { totalJobs, activeJobs, totalRecruiters, totalInterviews, completedInterviews, evaluatedInterviews } }`

---

## Guest Routes — /api/guest

### POST /api/guest/start

Public.

Input: `{ name, email, jobId? }`

Flow: check not already registered user → check no ongoing interview → create/update GuestSession (stores jobId) → generate magic link token → store in Valkey (24h TTL) → queue magic link email (link includes jobId as query param)

### GET /api/guest/verify/:token

Public.

Flow: get guestId from Valkey → mark isEmailVerified = true → generate resultsToken → delete Valkey key (one-time use) → return guest JWT (24h)

Response: `{ success, data: { accessToken, guest: { id, name, email, role: "guest" } } }`

### GET /api/guest/results/:token

Public. Permanent access via resultsToken.

Flow: find GuestSession by resultsToken → return all interviews + evaluations

### POST /api/guest/convert

Requires: guest JWT

Input: `{ password }`

---

## Interview Routes — /api/interview

All routes require authentication.

### POST /api/interview/start/:jobId

Requires: candidate | guest

Flow: load job → check isActive → check 30-day cooldown → check no ongoing interview → create InterviewSession (PENDING) → pre-generate intro question via Gemini → store in Valkey (5min TTL) → return sessionId

Response: `{ success, data: { sessionId, jobTitle, maxQuestions, difficulty } }`

### GET /api/interview/my

Requires: candidate

Returns paginated interview sessions for the authenticated candidate.

Input (query): `{ page?, limit?, status? }`

### GET /api/interview/:id

Returns session details. Candidates/guests can only access their own.

### POST /api/interview/:id/request-results

Requires: candidate | guest (own session only)

Flow: verify status is COMPLETED → update status to RESULTS_REQUESTED → fire BullMQ finalEvaluation job

### GET /api/interview/:id/results

Response: `{ success, data: { status: "PENDING" | "READY", session?, evaluation? } }`

### GET /api/interview/job/:jobId

Requires: company_admin | recruiter | admin

Returns paginated interview sessions for a job.

### GET /api/interview/candidate/:uid

Requires: company_admin | recruiter | admin

Returns paginated interview sessions for a candidate.

---

## Proctoring Routes — /api/proctoring

All routes require authentication.

### POST /api/proctoring/:id/event

Requires: candidate | guest (own session only)

Records a proctoring violation event.

Input: `{ type, timestamp, count }`

Types: `tab_switch | window_blur | fullscreen_exit | copy_paste | no_face | multiple_faces | looking_away`

### GET /api/proctoring/:id/events

Requires: company_admin | recruiter | admin

Returns all proctoring events for a session + summary object.

Response: `{ success, data: { events, summary, totalViolations } }`

---

## WebSocket — ws://host/ws?token=JWT&sessionId=xxx

Authentication: JWT passed as query param on connect.

Guest JWT payload: `{ userId: guestSessionId, role: "guest" }`

Registered JWT payload: `{ userId: userId, role: "candidate" }`

### Connection flow

1. Extract token + sessionId from URL params (in wsServer.ts)
2. Verify JWT via wsAuth.ts (checks ban status for registered users, skips for guests)
3. Pass sessionId to onClientConnect handler
4. Load InterviewSession from DB (populated with jobId)
5. Verify ownership
6. If status is not PENDING/ONGOING/PAUSED → reject with close code 1008
7. If ONGOING or PAUSED → reattach context from DB values, mark ONGOING, re-stream last AI message
8. If PENDING → attach fresh context, mark ONGOING, fetch/generate intro question (Valkey cache first)
9. Stream intro question sentence-by-sentence → save via BullMQ

### Client → Server Messages

#### interview.answer

Payload: `{ text: string }`

Flow: validate → abort active stream → invoke LangGraph (thread_id = sessionId) → route final state → stream response

#### interview.interrupt

Payload: none

Flow: abort active stream → if double interrupt: skip question → else: invoke LangGraph with [INTERRUPTED] → stream shortened question

#### interview.ping

Response: `{ type: "interview.pong", payload: { timestamp } }`

### Server → Client Messages

All streaming messages include `questionId` in payload (except clarification which uses frontend-generated UUID).

```
interview.question_sentence   → { text, questionId } — streamed sentence
interview.question_shortened  → { text, questionId } — after interruption (same questionId as current)
interview.clarification       → { text } — no questionId (clarification, not a new question)
interview.question_end        → { questionCount, questionId? } — stream complete signal
interview.completed           → { message, questionCount } — all questions done
interview.error               → { error } — something went wrong
interview.pong                → { timestamp } — keepalive ack
```

### Disconnect flow

If session status is ONGOING → mark PAUSED (not ABANDONED), allowing reconnection within the PAUSED window.

---

## LangGraph Interview Graph

Thread ID = sessionId (enables per-session state persistence + reconnection recovery)

### Nodes

```
loadSessionNode          → reads DB (config) + checkpointer (flow state) + DB (conversationSummary priority)
detectIntentNode         → LLM Call 1: classify as answer | clarification | off_topic
respondClarificationNode → passes clarification responseText through
redirectNode             → passes off_topic responseText through
shortenQuestionNode      → LLM: shorten question to one sentence starting with "In short —"
evaluateNode             → Single LLM call: evaluate answer + generate next question text (voice-natural phrasing in prompt)
generateNextQuestionNode → fires BullMQ jobs (saveMessage x2, saveEvaluation) + updates state
checkEndConditionNode    → checks completion → updates DB (status, questionCount, topicsCovered, remainingTopics)
```

### Routing

```
detectIntent
  wasInterrupted=true  → shortenQuestion → END
  clarification        → respondClarification → END
  off_topic            → redirect → END
  answer               → evaluate → generateNextQuestion → checkEndCondition → END
```

---

## BullMQ Queues

### Interview Queue

```
saveMessage        → saves InterviewMessage to DB (role: AI | candidate)
saveEvaluation     → attaches per-question evaluation to InterviewMessage by questionId
updateSummary      → fires every 4 questions → LLM generates summary → saves to InterviewSession.conversationSummary
finalEvaluation    → pairs AI+candidate messages by questionId → calls finalEvaluator.ts → creates EvaluationModel → queues results email
sendResultsEmail   → queues to email queue
```

### Email Queue (all retry 3× with exponential backoff)

```
sendVerificationEmail      → account verification link (24h TTL token)
sendOtpEmail               → 6-digit OTP for password change (5min TTL)
sendInviteEmail            → recruiter invite link (48h TTL token)
sendGuestMagicLinkEmail    → guest magic link with jobId query param (24h TTL, Valkey)
sendResultsEmail           → results ready — resultsToken link for guests, sessionId link for candidates
sendSessionAbandonedEmail  → notifies candidate of server-crash session recovery
```

---

## Background Jobs on Bootstrap

```
connectDB()              → connects Mongoose to MongoDB
seedRootAdmin()          → creates admin from env vars if not exists (idempotent)
recoverStaleSessions()   → marks ONGOING sessions older than 2h as ABANDONED (server_crash) → notifies candidates
startWorkers()           → starts interview worker + email worker
```

---

## Key Models

```
User                → email, passwordHash, role, isVerified, isBanned, refreshToken
CandidateProfile    → userId, name, email, resumeUrl, extractedResumeData, interviewCount
RecruiterProfile    → userId, name, email, companyId[] (multi-company — array)
AdminProfile        → userId, name, email (serves both admin + company_admin roles)
Company             → name, slug, ownerId, isActive, website, logo, industry, size
Job                 → title, slug, companyId, createdBy, difficulty, experienceLevel, topicsToCover, mustAskTopics, systemPrompt, isActive, interviewDurationMinutes, maxQuestions
GuestSession        → name, email, isEmailVerified, resultsToken, convertedToUserId, jobId
InterviewSession    → candidateId|guestId, jobId, status, difficulty, maxQuestions, questionCount, conversationSummary, topicsCovered, remainingTopics, abandonReason, startedAt, endedAt
InterviewMessage    → sessionId, role (AI|candidate), content, questionId, topic, evaluation (embedded), metadata
Evaluation          → sessionId, candidateId|guestId, overallScore, technicalScore, communicationScore, problemSolvingScore, strengths, weaknesses, recommendations, hiringRecommendation, summary
ProctoringEvent     → sessionId, candidateId|guestId, type, count, timestamp
VerificationToken   → userId, token, expiresAt (MongoDB TTL)
InviteToken         → companyId, invitedBy, email, token, expiresAt (MongoDB TTL)
Otp                 → userId, otp, purpose, expiresAt (MongoDB TTL)
```

## Interview Session Statuses

```
PENDING            → created via HTTP, not yet WebSocket-connected
ONGOING            → WebSocket connected, interview in progress
PAUSED             → WebSocket disconnected mid-interview (candidate refresh/network drop) — resumable
COMPLETED          → all questions answered, awaiting results request
RESULTS_REQUESTED  → candidate requested evaluation, BullMQ processing
EVALUATED          → final evaluation complete, results available
ABANDONED          → PAUSED window expired, or server-crash recovery, or manual cancel
CANCELLED          → cancelled by recruiter/admin
```

## Cooldown Rules

```
30 days per job per user/guest
ABANDONED (candidate_disconnect) → counts toward cooldown
ABANDONED (server_crash)         → exempt, candidate can retry immediately
PAUSED                           → exempt, candidate can reconnect and continue
```

## Rate Limiting (Valkey-backed)

```
apiLimiter       → 500 req/15min per IP — global /api/*
authLimiter      → 20 req/15min per IP — signin, signup, refresh, invite/accept
emailLimiter     → 10 req/60min per IP — resend-verification, request-otp
interviewLimiter → 20 req/60min per IP — interview start
```

## Valkey Cache Keys (centralized in cache-keys.ts)

```
guest:magic:{token}         → guestSessionId (24h TTL) — magic link verification
interview:intro:{sessionId} → { content, questionId, topic } (5min TTL) — pre-generated intro question
```

---

## Architecture Overview

```mermaid
flowchart TB
  subgraph Client["Frontend (Vite :5173)"]
    UI[React UI]
    WS[WebSocket Client]
    PR[Proctoring Monitor]
  end

  subgraph API["Express API"]
    Auth["/api/auth"]
    User["/api/user"]
    Job["/api/job"]
    Company["/api/company"]
    Guest["/api/guest"]
    Interview["/api/interview"]
    Admin["/api/admin"]
    Proctoring["/api/proctoring"]
    WSS["WS /ws"]
  end

  subgraph Data["Data Layer"]
    Mongo[(MongoDB)]
    Valkey[(Valkey/Redis)]
  end

  subgraph Async["Background"]
    IQ[Interview Queue]
    EQ[Email Queue]
    LG[LangGraph + Gemini]
  end

  UI --> Auth & User & Job & Company & Guest & Interview & Admin
  PR --> Proctoring
  WS --> WSS
  WSS --> LG
  API --> Mongo
  API --> Valkey
  WSS --> Valkey
  Interview --> IQ
  Auth --> EQ
  IQ --> Mongo
  EQ --> Resend[Resend]
  LG --> Gemini[Gemini API]
```

## Interview Real-Time Flow

```mermaid
sequenceDiagram
  participant C as Candidate
  participant API as REST API
  participant V as Valkey
  participant WS as WebSocket
  participant G as LangGraph
  participant Q as BullMQ

  C->>API: POST /interview/start/:jobId
  API->>V: cache intro question (5min)
  API-->>C: { sessionId, jobTitle, maxQuestions, difficulty }

  C->>WS: connect ?token=&sessionId=
  WS->>V: fetch intro (or regenerate)
  WS-->>C: interview.question_sentence × N (stream)
  WS->>Q: saveMessage (intro, async)

  loop Each answer
    C->>WS: interview.answer { text }
    WS->>G: invoke (thread_id = sessionId)
    G->>Q: saveMessage, saveEvaluation (async)
    alt clarification / off_topic
      WS-->>C: interview.clarification
    else next question
      WS-->>C: interview.question_sentence × N
    else complete
      WS-->>C: interview.completed
    end
  end

  C->>API: POST /interview/:id/request-results
  API->>Q: finalEvaluation
  Q-->>C: email (resultsToken link for guests, sessionId link for candidates)
```