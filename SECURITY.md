# Connect Tech — Security Architecture & RBAC Policy

This document details the security model, authorization controls, data validation rules, and threat mitigations implemented in **Connect Tech**.

---

## 🔒 1. Authentication Architecture

* **Mechanism**: State-free JSON Web Tokens (JWT) stored in HTTP-only, `SameSite=Lax` cookies.
* **Encryption & Hashing**:
  * Passwords hashed using `bcryptjs` with salt factor 10.
  * JWT tokens signed using HMAC SHA-256 via `jose` library using `AUTH_SECRET`.
* **Session Lifetime**: 7-day expiration with automatic server-side cookie verification on protected routes.
* **Token Isolation**: Auth tokens are marked `HttpOnly`, preventing client-side JavaScript access (`XSS` mitigation).

---

## 🛡️ 2. Role-Based Access Control (RBAC) Matrix

Server-side authorization is enforced on all API endpoints and page routes using session identity. Client-supplied user IDs or role claims are never trusted.

| Resource / Endpoint | Unauthenticated | Student (`STUDENT`) | Admin (`ADMIN`) |
| :--- | :---: | :---: | :---: |
| **Landing & Login** (`/`, `/login`, `/register`) | ✅ Allowed | ✅ Allowed | ✅ Allowed |
| **Skill Discovery** (`/discover`, `/api/skills/search`) | ✅ Allowed | ✅ Allowed | ✅ Allowed |
| **Student Dashboard** (`/dashboard`) | ❌ 401 Redirect | ✅ Allowed | ✅ Allowed |
| **Profile & Settings** (`/settings`, `/api/profile`) | ❌ 401 Unauthorized | ✅ Own Profile Only | ✅ Own Profile Only |
| **Public Profiles** (`/profile/[id]`) | ✅ Allowed | ✅ Allowed | ✅ Allowed |
| **Guidance Requests** (`/api/requests`) | ❌ 401 Unauthorized | ✅ Participant Only | ✅ Participant Only |
| **Skill Quizzes (Taking)** (`/api/assessments/[id]/attempts`) | ❌ 401 Unauthorized | ✅ Allowed | ✅ Allowed |
| **Peer Ratings** (`/api/ratings`) | ❌ 401 Unauthorized | ✅ Eligible Session Only | ✅ Eligible Session Only |
| **User Reporting** (`/api/reports`) | ❌ 401 Unauthorized | ✅ Allowed (No Self-Report) | ✅ Allowed |
| **Admin Panel** (`/admin`, `/api/admin/*`) | ❌ 401 Redirect | ❌ 403 Forbidden | ✅ Allowed |

---

## 🎯 3. Specific Security Controls & Mitigations

### 3.1 Server-Side Quiz Scoring & Answer Privacy
* **Threat**: Students inspecting browser developer tools to view correct answers or submit spoofed test scores.
* **Mitigation**:
  * Assessment GET endpoints strip `correctAnswer` fields before sending questions to the browser.
  * Attempt POST submissions submit only option choices (`A`, `B`, `C`, `D`). The server evaluates correct answers, calculates score percentages, determines pass/fail status, and persists attempts.

### 3.2 IDOR & Participant Authorization
* **Threat**: User A attempting to inspect, modify, or accept User B's guidance request by manipulating route parameters (`?id=REQ_ID`).
* **Mitigation**:
  * Guidance request PATCH operations verify that `session.id === request.receiverId` before allowing status transitions (`ACCEPTED` / `REJECTED`).
  * Completion operations verify `session.id === senderId || session.id === receiverId`.

### 3.3 Guidance Request State Machine Validation
* **Threat**: Arbitrary status updates or invalid state jumps (e.g. `PENDING` directly to `COMPLETED`).
* **Mitigation**:
  * Strict server-side state machine enforcement:
    * `PENDING` → `ACCEPTED` or `REJECTED`
    * `ACCEPTED` → `COMPLETED`
  * Duplicate pending request blocking prevents spam requests for the same skill between the same user pair.
  * Self-guidance requests (`senderId === receiverId`) are rejected with `400 Bad Request`.

### 3.4 Peer Rating Eligibility & Unique Constraints
* **Threat**: Unrelated users submitting fake reviews or spamming multiple ratings for a single interaction.
* **Mitigation**:
  * Server verifies that the guidance request has status `COMPLETED`.
  * Server verifies that `session.id` is the sender or receiver of the completed request.
  * Self-ratings are blocked (`reviewerId === receiverId`).
  * Database constraint `@@unique([guidanceRequestId, reviewerId])` prevents duplicate evaluations at the SQL level.

### 3.5 Admin Moderation Safety
* **Threat**: Admin accounts accidentally suspending themselves or unauthorized students performing admin tasks.
* **Mitigation**:
  * Admin API endpoints verify `session.role === "ADMIN"` server-side.
  * Admin self-suspension (`admin.id === targetUser.id`) is explicitly blocked with `400 Bad Request`.

---

## 🧹 4. Error Handling & Data Privacy

* **Generic Errors**: API routes capture Prisma request errors and output clean generic user messages (e.g., `"Resource conflict"` or `"Database error"`), suppressing SQL traces and internal file paths.
* **Payload Privacy**: Password hashes (`passwordHash`) are excluded from query selectors.
