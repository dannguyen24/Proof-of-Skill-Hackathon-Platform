# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Full-stack Hackathon Competition Platform with RBAC.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: Session-based (express-session + connect-pg-simple + bcryptjs)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Architecture

### Packages
- `artifacts/api-server` — Express 5 API on port 8080, routes at `/api/...`
- `artifacts/hackathon-platform` — React/Vite frontend
- `lib/db` — Drizzle ORM schema and client
- `lib/api-spec` — OpenAPI spec (source of truth)
- `lib/api-client-react` — Generated React Query hooks + Zod schemas
- `lib/api-zod` — Generated Zod validation schemas

### Auth
- Session-based authentication with `express-session` + `connect-pg-simple`
- Passwords hashed with bcryptjs (10 rounds)
- Sessions stored in PostgreSQL `session` table
- Routes: POST `/api/auth/signup`, POST `/api/auth/signin`, POST `/api/auth/signout`, GET `/api/auth/me`
- Frontend: `AuthContext` in `src/context/auth.tsx` fetches `/api/auth/me` on mount
- Guest users redirected to `/sign-in`

### RBAC
- Roles: `recruiter`, `applicant`, `admin`
- Recruiter sees: My Challenges, full competition management, talent pool, leaderboards
- Applicant sees: Open Competitions, Teams, My Submissions
- Route protection in `App.tsx` via `ProtectedRouter` component
- Recruiter-only routes: `/competitions/new`, `/evaluations/new`, `/recruiters`

### Industry-specific competitions
- Industries: `medical`, `electrical`, `civil`, `software`, `finance`
- Scoring formula: `S = w_t·T + w_i·I + w_c·C`
- Each industry gets different icon/color theming

## Test Accounts
- Recruiter: `morgan@nexuscorp.com` / `nexus123`
- Applicant: `jamie@dev.io` / `nexus123`

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
