# Connect Tech — Technical Architecture Document

This document outlines the architecture, component interaction, data flow, and database entity design of **Connect Tech**.

---

## 🏗️ High-Level System Architecture

```
                               ┌──────────────────────────────────┐
                               │           Web Browser            │
                               │  (React 19 / Tailwind CSS UI)    │
                               └────────────────┬─────────────────┘
                                                │
                                    HTTPS & HTTP-Only Cookies
                                                │
                                                ▼
                               ┌──────────────────────────────────┐
                               │       Next.js App Router         │
                               │   Middleware & Route Handlers    │
                               └────────────────┬─────────────────┘
                                                │
                                     Session & Zod Validation
                                                │
                                                ▼
                               ┌──────────────────────────────────┐
                               │      Server Authorization &      │
                               │       Business Logic Layer       │
                               └────────────────┬─────────────────┘
                                                │
                                          Prisma ORM
                                                │
                                                ▼
                               ┌──────────────────────────────────┐
                               │        Database Layer            │
                               │  (PostgreSQL / SQLite Storage)   │
                               └──────────────────────────────────┘
```

---

## 🔄 Core Workflows & Data Flow

### 1. Guidance Request State Machine
```
   [ Learner ] ──( Send Request )──► [ PENDING ]
                                         │
                         ┌───────────────┴───────────────┐
                         ▼                               ▼
                 ( Accept Request )              ( Reject Request )
                         │                               │
                         ▼                               ▼
                    [ ACCEPTED ]                    [ REJECTED ]
                         │
             ( Complete Session )
                         │
                         ▼
                   [ COMPLETED ] ──► ( Unlocks Peer Rating Eligibility )
```

### 2. Assessment Scoring Workflow
```
[ Student ] ──► Request Quiz ──► Server returns Safe Questions (Answers omitted)
     │
     └─────────► Select Options (A/B/C/D) ──► Submit Answers Array
                                                   │
                                                   ▼
                                       Server Scoring Engine
                                  (Compares with Question.correctAnswer)
                                                   │
                                                   ▼
                                    Persists Attempt & AttemptAnswer
                                                   │
                                                   ▼
                                  Returns Score %, Pass/Fail Result
```

---

## 🗄️ Entity Relationship Summary

* **User**: Represents student & admin accounts (`id`, `name`, `email`, `role`, `accountStatus`, `verificationStatus`).
* **Skill**: Catalog of platform skills (`id`, `name`, `category`, `description`).
* **UserSkill**: Mapping of user skills (`userId`, `skillId`, `proficiencyLevel`, `canTeach`).
* **GuidanceRequest**: Mentorship interaction (`senderId`, `receiverId`, `skillId`, `message`, `status`).
* **Assessment**: Skill quiz definition (`skillId`, `title`, `description`, `passScore`).
* **Question**: Quiz item (`assessmentId`, `question`, `optionA-D`, `correctAnswer`).
* **AssessmentAttempt**: Student test attempt (`userId`, `assessmentId`, `score`, `passed`).
* **Rating**: 3D peer evaluation (`guidanceRequestId`, `reviewerId`, `receiverId`, `communicationScore`, `knowledgeScore`, `helpfulnessScore`).
* **Report**: Student safety report ticket (`reporterId`, `reportedUserId`, `reason`, `description`, `status`).

---

## 📂 Modular Design & Separation of Concerns

1. **Presentation Layer (`src/app`, `src/components`)**: React client components rendering lightweight interfaces, handling user form inputs, dialogs, and loading states.
2. **API Route Handler Layer (`src/app/api`)**: Endpoint handlers parsing HTTP requests, verifying auth cookies via `getSession()`, validating Zod schemas, executing queries, and returning JSON responses.
3. **Data Access Layer (`src/lib/db/prisma.ts`)**: Singleton Prisma client instance managing connection pools to SQLite or PostgreSQL.
