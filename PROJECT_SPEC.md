# CONNECT TECH — PROJECT SPECIFICATION v1.0

> "Connect Tech should prioritize a complete, secure and understandable student-to-student guidance workflow over feature quantity."

## 1. Project Overview
- **Project Name**: Connect Tech
- **Domain**: Student Skill-Sharing & Peer Mentorship
- **Application Type**: Full-Stack Web Application (Next.js App Router + TypeScript + Prisma + PostgreSQL)
- **Target Users**: College students looking to share knowledge and seek peer guidance.

## 2. Core Workflow Loop
1. Student wants to learn a skill.
2. Discovers a peer with proven proficiency and "Can Teach" status.
3. Views peer profile.
4. Sends a guidance request with specific topic details.
5. Receiver accepts or rejects the request.
6. Learning interaction occurs.
7. Request is marked completed.
8. Student submits feedback & 3-point rating (Communication, Knowledge, Helpfulness).

## 3. Scope Freeze (MVP v1.0)
- **Included**: Authentication, Profiles, Skill Catalog, Skill Management, Peer Discovery & Search, Guidance Request State Machine, Skill Assessments & Server-scored Quizzes, Peer Ratings & Feedback, Admin Panel & User Reporting.
- **Postponed (v2.0)**: Real-time WebSocket chat, Push notifications, AI-generated roadmaps, Leaderboards, Certificates, Video calling.

## 4. Technical Stack
- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS, Lucide Icons, shadcn/ui design language.
- **Backend**: Next.js Route Handlers, Zod validation, Server-side authorization & ownership checks.
- **Database**: PostgreSQL (Neon cloud), Prisma ORM.
- **Authentication**: Auth.js / Custom JWT Session handler with Role-Based Access Control (STUDENT, ADMIN).

## 5. Development Roadmap Milestones
- [x] **Step 1: Project Foundation** (Next.js, TypeScript, Tailwind, structure setup, build validation)
- [x] **Step 2: Database Foundation** (Prisma schema, 10 entities, relations, SQLite dev setup, seed script)
- [x] **Step 3: Authentication & Account Control** (Register, Login, Password Hashing, Session JWT, Proxy/Middleware, Role Checks)
- [x] **Step 4: Student Profile & Skills** (Profile CRUD, Skill Management, Proficiency & CanTeach toggle, Duplicate check, Ownership rules)
- [x] **Step 5: Skill Discovery** (Search API, Skill/Proficiency/Branch/Year/CanTeach filters, Mentor cards, Privacy rules, Empty state UI)
- [x] **Step 6: Guidance Request System** (State machine: PENDING -> ACCEPTED / REJECTED -> COMPLETED, Service Layer, SendRequestModal, Received & Sent Tabs)
- [x] **Step 7: Assessment System** (Admin management dashboard, quiz CRUD, question & option management, 100% server-side scoring engine, attempt history, payload privacy)
- [x] **Step 8: Peer Ratings & Feedback** (Evaluation after completed guidance, 1-5 star ratings for Communication/Knowledge/Helpfulness, RatingModal, server-side participant authorization & duplicate prevention, profile rating aggregates)
- [x] **Step 9: Admin Panel & User Reporting** (Admin dashboard overview, user account status management ACTIVE/SUSPENDED, student reporting system, report moderation state machine, skill catalog management, integrated Step 7 assessment admin, server-side RBAC)
- [x] **Step 10: Security, Integration & Regression Testing** (21-point automated security/integration test suite, payload privacy enforcement, IDOR ownership verification, server-side role matrix, 100% server quiz scoring, database integrity, 0 build errors)
- [x] **Step 11: UI Polish & Responsive Design** (Global design system standardization, Slate-50 background, Blue-600 primary palette, typography hierarchy, dynamic responsive Navbar with mobile drawer, polished Landing, Auth, Dashboard, Discovery, Requests, Assessments, Ratings & Admin views, 320px–1920px responsiveness, 0 build errors, 21/21 regression tests pass)
- [x] **Step 12: Deployment & Final Deliverables** (Production readiness audit, environment template security, .gitignore verification, 32-point verification checklist, 0 TypeScript/ESLint errors, 21/21 regression tests pass, README.md, DEPLOYMENT.md, SECURITY.md, ARCHITECTURE.md, and DEMO_CHECKLIST.md deliverables completed)

