# Vercel deployment

This project uses the Next.js App Router and PostgreSQL through Prisma. The root vercel.json selects Vercel's Next.js framework preset; Vercel can use the repository's npm run build script and its default Next.js output handling.

## Before importing the project

1. Create a persistent PostgreSQL database with your provider.
2. Keep the database URL available for the schema setup and Vercel environment settings.
3. Generate an application secret with openssl rand -base64 32.

The Prisma schema is PostgreSQL. A local SQLite file is not suitable for the Vercel deployment because function filesystems are not a persistent application database.

## Vercel project settings

1. Import the repository into Vercel and use the repository root as the project root.
2. Leave the detected framework as **Next.js** and keep the default build and output settings.
3. Add these environment variables to **Production**, and to Preview/Development only when those deployments have their own database and secrets:

   | Variable | Value |
   | --- | --- |
   | DATABASE_URL | PostgreSQL connection string from your database provider |
   | AUTH_SECRET | Random secret generated for this deployment |

   If your provider supplies a pooled URL for serverless applications, use its recommended Prisma-compatible connection string. URL-encode special characters in the username or password.

4. Deploy. npm ci runs the postinstall script, which generates Prisma Client from prisma/schema.prisma; npm run build then builds the Next.js application.

NEXTAUTH_SECRET remains accepted for compatibility with older project settings, but new deployments should use AUTH_SECRET. Do not set conflicting values for both variables.

## Prepare the production database

Before serving the first deployment, apply the current schema to the production database from a trusted machine that has access to that database:

    npx prisma db push

Run this command with the production DATABASE_URL in the environment. It is a database setup step, not part of the Vercel build. Review schema changes before applying them to an existing production database.

Do not run npm run db:seed against a public production database: it creates demonstration accounts with shared development passwords.

## Local setup

Copy .env.example to .env, set a local PostgreSQL URL and a unique AUTH_SECRET, then run:

    npm ci
    npx prisma db push
    npm run db:seed
    npm run dev

## Troubleshooting

- **Prisma Client is missing:** confirm the install completed successfully; run npx prisma generate and redeploy.
- **The app cannot connect to PostgreSQL:** check that DATABASE_URL is set for the failing deployment environment, credentials are URL-encoded, and the database allows connections from the deployment.
- **Authentication does not persist:** confirm AUTH_SECRET is set consistently for the deployment and that the browser accepts secure cookies on the production domain.
