# Connect Tech — Deployment & Production Guide

This guide provides step-by-step instructions for deploying **Connect Tech** to a cloud environment (e.g. Vercel with Neon PostgreSQL).

---

## 📋 Prerequisites

1. **Node.js Environment**: Node.js `v20.x` or higher.
2. **Cloud PostgreSQL Database**: A managed PostgreSQL database instance (such as **Neon**, **Supabase**, or **AWS RDS**).
3. **Hosting Provider Account**: A cloud platform supporting Next.js App Router (such as **Vercel** or **Render**).

---

## 🗄️ Database Provisioning (PostgreSQL)

1. Create a PostgreSQL database instance on Neon or Supabase.
2. Retrieve the pooled connection string (with SSL mode enabled):
   ```env
   DATABASE_URL="postgresql://<user>:<password>@<host>/<database>?sslmode=require"
   ```
3. Update `prisma/schema.prisma` datasource provider for PostgreSQL if deploying with PostgreSQL:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
4. Run Prisma database migrations to create production tables:
   ```bash
   npx prisma db push
   ```
5. Seed initial skill catalog and admin account:
   ```bash
   npx tsx prisma/seed.ts
   ```

---

## 🔑 Environment Variables Configuration

Configure the following environment variables in your Vercel or cloud provider project settings:

| Variable | Recommended Production Value | Description |
| :--- | :--- | :--- |
| `DATABASE_URL` | `postgresql://...` | Connection URL to production PostgreSQL instance |
| `AUTH_SECRET` | `<32-byte random base64 string>` | Secret key for JWT cookie signature validation |
| `AUTH_URL` | `https://your-domain.vercel.app` | Canonical production URL |
| `NODE_ENV` | `production` | Enables production optimizations |

### Generating a Secure AUTH_SECRET
Run in terminal:
```bash
openssl rand -base64 32
```

---

## 🚀 Deployment Steps (Vercel)

1. **Push Repository**: Ensure all local changes are committed and pushed to GitHub / GitLab.
2. **Import Project into Vercel**:
   - Go to [Vercel Dashboard](https://vercel.com/dashboard) → **Add New** → **Project**.
   - Select the `Connect_Tech` repository.
3. **Configure Build Settings**:
   - **Framework Preset**: Next.js
   - **Build Command**: `npx prisma generate && next build`
   - **Output Directory**: `.next`
4. **Environment Variables**: Add `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`, and `NODE_ENV`.
5. **Deploy**: Click **Deploy**. Vercel will build static assets and deploy dynamic API route handlers.

---

## 🔍 Post-Deployment Verification Checklist

- [ ] **Database Connection**: Verify Prisma connects cleanly to PostgreSQL.
- [ ] **Registration & Login**: Test user registration and cookie session persistence.
- [ ] **Skill Discovery**: Test search and filter functionality on `/discover`.
- [ ] **Guidance Requests**: Send a test request and verify state machine transitions (`PENDING` → `ACCEPTED` → `COMPLETED`).
- [ ] **Assessment Quizzes**: Take a quiz and verify server-side score calculation.
- [ ] **Peer Ratings**: Submit feedback on a completed request and verify profile aggregates.
- [ ] **Admin Security**: Log in as admin (`admin@connecttech.edu`) and verify access to `/admin`. Attempt to access `/admin` as a normal student account to verify `403 Forbidden` response.

---

## 🛠️ Maintenance & Scaling Commands

```bash
# Apply schema changes to production database
npx prisma db push

# Open Prisma Studio to inspect production data
npx prisma studio

# View deployment logs
vercel logs
```
