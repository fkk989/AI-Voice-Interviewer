# Backend Structure

## Stack

| Concern          | Library / Tool                        |
| ---------------- | ------------------------------------- |
| Runtime          | Node.js + TypeScript                  |
| Framework        | Express.js                            |
| AI Orchestration | LangGraph + Gemini (Google GenAI SDK) |
| Database         | MongoDB + Mongoose                    |
| Cache / Queue    | Valkey (Redis-compatible) + BullMQ    |
| WebSocket        | ws library (custom server)            |
| Email            | Resend                                |
| Validation       | Zod v4                                |
| Auth             | JWT (jsonwebtoken) + bcrypt           |
| Queue UI         | Bull Board                            |

## Env (key variables)

```
PORT=8080
CLIENT_URL=http://localhost:5173
MONGODB_URI=...
VALKEY_URL=...
JWT_ACCESS_SECRET=...
JWT_REFRESH_SECRET=...
GEMINI_API_KEY=...
RESEND_API_KEY=...
SALT=10
BULL_BOARD_PASSWORD=...
```

---

## Folder Structure

```
src/
├── app/
│   ├── controllers/              # Request handlers — thin layer, delegates to service
│   │   ├── admin.controller.ts   # Platform admin — stats, users, companies
│   │   ├── auth.controller.ts    # signin, signup, refresh, verify, invite
│   │   ├── company.controller.ts # Company CRUD, recruiters, candidates, stats
│   │   ├── guest.controller.ts   # Guest start, verify, results, convert
│   │   ├── interview.controller.ts # Start, get, request-results, results, my sessions
│   │   ├── job.controller.ts     # Job CRUD + toggle active
│   │   ├── proctoring.controller.ts # Record + get proctoring events
│   │   └── user.controller.ts    # Profile get/update, OTP, change password
│   │
│   ├── queues/                   # BullMQ queue definitions + workers
│   │   ├── email.queue.ts        # Email job producer
│   │   ├── email.worker.ts       # Processes: verification, OTP, invite, magic link, results emails
│   │   ├── interview.queue.ts    # Interview job producer
│   │   └── interview.worker.ts   # Processes: saveMessage, saveEvaluation, updateSummary, finalEvaluation, sendResultsEmail
│   │
│   ├── routes/                   # Express routers (one per feature)
│   │   ├── index.ts              # Mounts all routers under /api/*
│   │   ├── admin.route.ts        # /api/admin — requires admin role
│   │   ├── auth.route.ts         # /api/auth — public + protected
│   │   ├── company.route.ts      # /api/company — requires auth
│   │   ├── guest.route.ts        # /api/guest — public + guest JWT
│   │   ├── interview.route.ts    # /api/interview — requires auth
│   │   ├── job.route.ts          # /api/job — public reads, protected writes
│   │   ├── proctoring.route.ts   # /api/proctoring — requires auth
│   │   └── user.route.ts         # /api/user — requires auth
│   │
│   ├── schemas/                  # Zod request validation schemas (one per feature)
│   │   ├── admin.schema.ts       # userQuerySchema, companyQuerySchema, adminParamsSchema
│   │   ├── auth.schema.ts        # signinSchema, signupCandidateSchema, signupCompanySchema, inviteSchema
│   │   ├── company.schema.ts     # createCompanySchema, updateCompanySchema, inviteRecruiterSchema
│   │   ├── guest.schema.ts       # guestStartSchema, guestConvertSchema
│   │   ├── interview.schema.ts   # startInterviewSchema, answerSchema
│   │   ├── job.schema.ts         # createJobSchema, updateJobSchema, jobFiltersSchema
│   │   ├── proctoring.schema.ts  # proctoringEventSchema
│   │   └── user.schema.ts        # updateProfileSchema, requestOtpSchema, changePasswordSchema
│   │
│   └── services/                 # Business logic layer
│       ├── admin.service.ts      # getUsers, getUserById, deleteUser, toggleUserBan, getCompanies, toggleCompanyBan, getStats
│       ├── auth.service.ts       # signup, signin, refresh, verifyEmail, resendVerification, verifyInvite, acceptInvite
│       ├── company.service.ts    # CRUD, invite recruiter, get recruiters/candidates/stats
│       ├── email.service.ts      # Email templates + Resend send() — verification, OTP, invite, magic link, results
│       ├── guest.service.ts      # start (magic link), verify, getResults, convert
│       ├── interview.service.ts  # start (pre-generate intro), getSession, requestResults, getResults, getMySessions, getCandidateSessions
│       ├── job.service.ts        # CRUD + toggleActive
│       ├── proctoring.service.ts # recordEvent, getSessionEvents
│       ├── user.service.ts       # getProfile, updateProfile, requestOtp, changePassword
│       └── llm/                  # LLM service layer (Gemini)
│           ├── evaluator.ts      # evaluateAndGenerateNext — single Gemini call: evaluate answer + generate next question
│           ├── finalEvaluator.ts # generateFinalEvaluation — full interview evaluation after completion
│           ├── intentDetector.ts # detectIntent — classify candidate message: answer/clarification/off_topic
│           ├── questionGenerator.ts # generateIntroQuestion — opening question stream
│           └── questionShortener.ts # shortenQuestion — shorten current question to one sentence
│
├── clients/                      # External service clients (singletons)
│   ├── db.ts                     # Mongoose connection
│   ├── geminiClient.ts           # Google GenAI SDK instance
│   ├── queue.ts                  # BullMQ queue/worker factory
│   ├── resend.ts                 # Resend email client
│   └── valkey.ts                 # Valkey (Redis-compatible) connection
│
├── config/                       # Bootstrap + server setup
│   ├── bull-board.ts             # Bull Board UI setup (queue monitoring at /admin/queues)
│   ├── express.ts                # Express app — middleware, routes, error handlers
│   ├── recoverStaleSessions.ts   # On boot: marks ONGOING sessions > 2h as ABANDONED (server_crash), notifies candidates
│   ├── seedRootAdmin.ts          # On boot: creates admin from env vars if not exists (idempotent)
│   ├── server.ts                 # HTTP server creation
│   ├── shutdown.ts               # Graceful shutdown handler (SIGTERM/SIGINT)
│   ├── websocket.ts              # Mounts WS server on HTTP server, wires handlers
│   └── worker.ts                 # Starts email + interview BullMQ workers
│
├── middleware/                   # Express middleware
│   ├── asyncHandler.ts           # Wraps async controllers — catches errors, forwards to errorHandler
│   ├── auth.ts                   # authenticateToken, requireRole — JWT verify + ban check
│   ├── checkPermission.ts        # Resource-level RBAC: checkPermission(resource, action)
│   ├── errorHandler.ts           # Global error handler — maps AppError → HTTP response
│   ├── notFound.ts               # 404 handler for unmatched routes
│   ├── rateLimiter.ts            # Valkey-backed rate limiters (apiLimiter, authLimiter, emailLimiter, interviewLimiter)
│   └── validate.ts               # Zod validation middleware: validate(schema, 'body'|'query'|'params')
│
├── models/                       # Mongoose models + InferSchemaType exports
│   ├── admin-profile.model.ts    # AdminProfile — userId, name, email
│   ├── candidate-profile.model.ts # CandidateProfile — userId, name, email, resumeUrl, extractedResumeData, interviewCount
│   ├── company.model.ts          # Company — name, slug, ownerId, website, logo, industry, size, isActive
│   ├── evaluation.model.ts       # Evaluation — sessionId, scores (overall/technical/communication/problemSolving), strengths, weaknesses, recommendations, hiringRecommendation
│   ├── guest-session.model.ts    # GuestSession — name, email, isEmailVerified, resultsToken, convertedToUserId, jobId
│   ├── interview-message.model.ts # InterviewMessage — sessionId, role (AI|candidate), content, questionId, topic, evaluation (embedded), metadata
│   ├── interview-session.model.ts # InterviewSession — candidateId|guestId, jobId, status, difficulty, maxQuestions, questionCount, conversationSummary, topicsCovered, remainingTopics, abandonReason, startedAt, endedAt
│   ├── invite-token.model.ts     # InviteToken — companyId, invitedBy, email, token, expiresAt (MongoDB TTL)
│   ├── job.model.ts              # Job — title, slug, companyId, createdBy, difficulty, experienceLevel, topicsToCover, mustAskTopics, systemPrompt, isActive
│   ├── otp.model.ts              # Otp — userId, otp, purpose, expiresAt (MongoDB TTL)
│   ├── proctoring-event.model.ts # ProctoringEvent — sessionId, candidateId|guestId, type, count, timestamp
│   ├── recruiter-profile.model.ts # RecruiterProfile — userId, name, email, companyId[] (multi-company)
│   ├── user.model.ts             # User — email, passwordHash, role, isVerified, isBanned, refreshToken
│   └── verification-token.model.ts # VerificationToken — userId, token, expiresAt (MongoDB TTL)
│
├── orchestrator/
│   └── langgraph/
│       ├── checkpointer.ts       # MongoDB-backed LangGraph checkpointer (per-session state persistence)
│       ├── graphNodesRegistry.ts # Node registry — maps node names to handler functions
│       ├── interviewGraph.ts     # Graph definition — nodes, edges, conditional routing
│       ├── interviewState.ts     # LangGraph state schema (TypedDict equivalent)
│       └── nodes/                # Individual graph nodes
│           ├── checkEndConditionNode.ts   # Checks completion → updates DB (status, questionCount, topicsCovered)
│           ├── detectIntentNode.ts        # LLM call: classify as answer|clarification|off_topic
│           ├── evaluateNode.ts            # LLM call: evaluate answer + generate next question text
│           ├── generateNextQuestionNode.ts # Fires BullMQ jobs (saveMessage×2, saveEvaluation) + updates state
│           ├── loadSessionNode.ts         # Reads DB config + checkpointer flow state + conversationSummary
│           ├── redirectNode.ts            # Passes off_topic responseText through
│           ├── respondClarificationNode.ts # Passes clarification responseText through
│           └── shortenQuestionNode.ts     # LLM: shorten question to one sentence "In short —"
│
├── prompts/                      # LLM prompt text files
│   ├── final-evaluation.txt      # System prompt for final interview evaluation
│   ├── interviewer.txt           # Main interviewer system prompt (evaluate + generate)
│   └── intro.txt                 # Intro question generation prompt
│
├── shared/                       # Cross-cutting concerns + shared utilities
│   ├── cache-keys.ts             # CacheKeys object — centralized Valkey key templates
│   ├── constants.ts              # Role enum, InterviewStatus enum, shared constants
│   ├── errors/
│   │   ├── AppError.ts           # Base error class — statusCode + wsCloseCode
│   │   ├── HttpErrors.ts         # NotFoundError, BadRequestError, UnauthorizedError, ForbiddenError, ValidationError
│   │   ├── WsErrors.ts           # WebSocket-specific error classes
│   │   └── index.ts              # Barrel export
│   ├── interview.ts              # Shared interview helpers
│   ├── permissions.ts            # RBAC permissions map + can() helper (mirrored on frontend)
│   ├── queue-jobs.ts             # BullMQ job type definitions
│   ├── types/
│   │   ├── express.d.ts          # Express Request augmentation — req.user (AuthPayload)
│   │   ├── interview.types.ts    # Shared interview type definitions
│   │   └── process.env.d.ts      # process.env type declarations
│   └── utils/
│       ├── generateSlug.ts       # Slug generator for company/job names
│       └── getParams.ts          # Type-safe req.params extractor
│
├── websocket/
│   ├── handlers/
│   │   ├── handleAnswer.ts       # interview.answer — abort stream, invoke LangGraph, stream next question
│   │   ├── handleConnect.ts      # On WS connect — load session, verify ownership, stream intro question
│   │   ├── handleDisconnect.ts   # On WS close — abort stream, mark session PAUSED
│   │   ├── handleInterrupt.ts    # interview.interrupt — abort stream, shorten question or skip
│   │   ├── handlePing.ts         # interview.ping → interview.pong keepalive
│   │   └── index.ts              # onClientMessage router — dispatches by message.type
│   ├── utils/
│   │   ├── index.ts              # Barrel export
│   │   ├── streamQuestion.ts     # Sentence-level LLM stream → interview.question_sentence per sentence + question_end
│   │   └── streamResponse.ts     # Chunk-level stream → typed message per chunk + question_end (clarifications, shortened)
│   ├── types.ts                  # ClientContext, SessionContext, SocketMessage, WebSocketDependencies
│   ├── wsAuth.ts                 # verifyWsToken — JWT verify + ban check (guests skip DB lookup)
│   └── wsServer.ts               # createWebSocketServer — connection lifecycle, auth, message dispatch
│
└── index.ts                      # Entry point — bootstrap sequence:
                                  #   connectDB → seedRootAdmin → recoverStaleSessions
                                  #   → startWorkers → createServer → mountWS → listen
```

---

## Request Lifecycle

```
HTTP Request
  → rateLimiter (Valkey-backed, per IP or userId)
  → authenticateToken (JWT verify → req.user)
  → requireRole / checkPermission (RBAC)
  → validate(schema, part) (Zod)
  → asyncHandler(controller)
    → service.method()
      → Model / external client
    → res.json({ success, ...result })
  → errorHandler (maps AppError → status + code + message)
```

## WebSocket Lifecycle

```
WS Connect (?token=JWT&sessionId=xxx)
  → wsAuth.verifyWsToken (JWT + ban check)
  → handleConnect (load session, verify ownership, stream intro)
    → streamQuestion (sentence-by-sentence → question_sentence × N → question_end)
    → BullMQ saveMessage (async, non-blocking)

WS Message (interview.answer)
  → handleAnswer
    → LangGraph.invoke (thread_id = sessionId)
      → loadSessionNode → detectIntentNode → [route]
      → evaluateNode (single Gemini call: evaluate + generate next question)
      → generateNextQuestionNode (BullMQ: saveMessage, saveEvaluation)
      → checkEndConditionNode (DB update)
    → streamQuestion / streamResponse / sendMessage(completed)

WS Close
  → handleDisconnect → mark session PAUSED
```

## LangGraph Interview Graph

```
                    ┌─────────────────┐
                    │  loadSessionNode │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │ detectIntentNode │
                    └────────┬────────┘
                             │
           ┌─────────────────┼─────────────────┐
           │                 │                 │
    wasInterrupted      clarification      off_topic
           │                 │                 │
    ┌──────▼──────┐  ┌───────▼───────┐  ┌──────▼──────┐
    │ shortenQ    │  │ respondClarif │  │ redirectNode │
    └──────┬──────┘  └───────┬───────┘  └──────┬──────┘
           │                 │                 │
           └─────────────────┴─────────────────┘
                             │ answer
                    ┌────────▼────────┐
                    │  evaluateNode   │  ← single Gemini call
                    └────────┬────────┘    (evaluate + generate next Q)
                             │
                    ┌────────▼────────────┐
                    │ generateNextQuestion │  ← BullMQ jobs
                    └────────┬────────────┘
                             │
                    ┌────────▼──────────┐
                    │ checkEndCondition │  ← DB update
                    └───────────────────┘
```

## Session Statuses

```
PENDING           → created via HTTP, not yet WebSocket-connected
ONGOING           → WebSocket connected, interview in progress
PAUSED            → WebSocket disconnected mid-interview (candidate refresh/disconnect)
COMPLETED         → all questions answered, awaiting results request
RESULTS_REQUESTED → candidate requested evaluation, BullMQ processing
EVALUATED         → final evaluation complete, results available
ABANDONED         → disconnected and PAUSED window expired, or manual abandon
CANCELLED         → cancelled by recruiter/admin
```

## BullMQ Queues

### Interview Queue

| Job                | Description                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------------ |
| `saveMessage`      | Persists AI/candidate message to InterviewMessageModel                                           |
| `saveEvaluation`   | Attaches per-question evaluation to InterviewMessage by questionId                               |
| `updateSummary`    | Every 4 questions — LLM generates rolling summary → InterviewSession.conversationSummary         |
| `finalEvaluation`  | Pairs AI+candidate messages → finalEvaluator.ts → creates EvaluationModel → queues results email |
| `sendResultsEmail` | Queues to email queue                                                                            |

### Email Queue (all retry 3× with exponential backoff)

| Job                       | Description                                                                              |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| `sendVerificationEmail`   | Account verification link (24h TTL token)                                                |
| `sendOtpEmail`            | 6-digit OTP for password change (5min TTL)                                               |
| `sendInviteEmail`         | Recruiter invite link (48h TTL token)                                                    |
| `sendGuestMagicLinkEmail` | Guest magic link with jobId (24h TTL, Valkey)                                            |
| `sendResultsEmail`        | Results ready notification — resultsToken link for guests, sessionId link for candidates |

## Rate Limiting (Valkey-backed)

| Limiter            | Limit                | Applied to                             |
| ------------------ | -------------------- | -------------------------------------- |
| `apiLimiter`       | 500 req/15min per IP | All `/api/*`                           |
| `authLimiter`      | 20 req/15min per IP  | signin, signup, refresh, invite/accept |
| `emailLimiter`     | 10 req/60min per IP  | resend-verification, request-otp       |
| `interviewLimiter` | 20 req/60min per IP  | interview start                        |

## Valkey Cache Keys (centralized in cache-keys.ts)

| Key                           | TTL  | Value                            |
| ----------------------------- | ---- | -------------------------------- |
| `guest:magic:{token}`         | 24h  | guestSessionId                   |
| `interview:intro:{sessionId}` | 5min | `{ content, questionId, topic }` |
