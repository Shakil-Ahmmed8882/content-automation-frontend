# Content Automation Platform — Frontend

**Write once. Publish across supported platforms. Track every execution.**

[![Live application](https://img.shields.io/badge/Live%20application-Vercel-000000?logo=vercel)](https://content-automation-frontend-ten.vercel.app)
[![Backend repository](https://img.shields.io/badge/Backend-GitHub-181717?logo=github)](https://github.com/Shakil-Ahmmed8882/content-automation-backend)

## Overview

A full-stack social publishing application designed to reduce repetitive content distribution work. The web client brings content composition, social account connections, publishing requests and execution monitoring into one workspace.

This is an independent, AI-assisted personal project, built across a Next.js frontend and a separate Express backend.

## Business Problem

Publishing the same content manually across multiple platforms is repetitive. External API failures and expired account credentials also make it difficult to track which publications succeeded and which need attention.

The platform addresses this through a shared publishing workspace and a background execution system that records publishing outcomes.

## My Contributions

- Designed and developed the product across frontend and backend, from requirements and data modeling to implementation and verification.
- Built the frontend workflow for composing posts, connecting social accounts, triggering publishing and monitoring execution outcomes.
- Established a structured data-access layer, session management and reusable UI foundations.
- Used AI-assisted, spec-driven development with OpenSpec, architectural decision logs and independently verifiable execution slices.

## Key Capabilities

- Content composition and publishing workflows for supported social platforms.
- OAuth connection management and connection-status feedback.
- Execution monitoring, publication outcomes and failure-recovery workflows.
- Cookie-based authentication and session recovery.
- Premium payment integration through the bKash sandbox.

### Current status

LinkedIn and Facebook Pages are the intended publishing integrations. Some provider capabilities are flag-gated or awaiting platform approval; production multi-account publishing is not claimed. The payment integration is sandbox-only. The hosted frontend is a project demo, not evidence of production publishing or real transactions.

## Architecture & Technical Decisions

~~~mermaid
flowchart TD
    User["User"] --> UI["Next.js application"]
    UI --> Hooks["TanStack Query hooks"]
    Hooks --> API["Typed API functions / ofetch"]
    API --> Proxy["Same-origin API proxy in deployment"]
    Proxy --> Backend["Express API"]
    Backend --> Queue["BullMQ and Redis"]
    Backend --> DB["PostgreSQL"]
    Queue --> Worker["Publishing worker"]
    Worker --> Providers["Social provider APIs"]
    Worker --> DB
~~~

| Challenge | Engineering decision |
| --- | --- |
| Keeping frontend requests and server state consistent | Thin API functions with TanStack Query hooks, query keys and invalidation |
| Concurrent authentication failures | Single-flight session refresh and bounded retry behavior |
| Cross-origin cookie behavior | Same-origin API proxy for the deployed frontend |
| Showing asynchronous publishing outcomes | Execution-status views and a read-only workflow graph |
| Keeping implementation aligned with requirements | OpenSpec changes, API contracts and documented architecture decisions |

Further reading: [Frontend architecture](docs/frontend-architecture.md) · [API contract](docs/api-contract.md) · [UI specification](docs/ui-spec.md) · [Decision log](docs/decisions.md).

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Application | Next.js 16, React 19, TypeScript |
| Interface | Tailwind CSS v4, shadcn/ui, React Flow |
| Server state and API | TanStack Query, ofetch |
| Forms and validation | React Hook Form, Zod |
| Tooling | Bun, Biome, OpenSpec |

## Application Screenshots

Additional product screenshots will be added after reviewing the demo with safe sample data.

## Live Demo & Walkthrough

- [Hosted application](https://content-automation-frontend-ten.vercel.app) — the frontend deployment is available as a project reference; end-to-end provider flows depend on configured accounts and services.
- Walkthrough video: pending verification.

## Case Study

A public case study is planned. The existing [engineering decision log](docs/decisions.md) documents the problems, alternatives, trade-offs and rationale behind the implementation.

## Related Repositories

- [Content Automation — Backend](https://github.com/Shakil-Ahmmed8882/content-automation-backend)

## Local Setup

### Prerequisites

- Bun
- A running [backend](https://github.com/Shakil-Ahmmed8882/content-automation-backend), with its database and Redis configured

~~~bash
bun install
cp .env.example .env.local
bun run dev
~~~

Set the local API URL in the ignored `.env.local` file using `NEXT_PUBLIC_API_BASE_URL`. Use the direct backend URL for local development. For same-origin deployment, configure `NEXT_PUBLIC_API_BASE_URL=/api/v1` and `API_PROXY_TARGET` according to the deployment environment.

Open http://localhost:3000.

### Development commands

| Command | Purpose |
| --- | --- |
| `bun run dev` | Start the development server |
| `bun run build` | Build the application |
| `bun run lint` | Run Biome checks |
| `bun run test` | Run automated tests |
| `npx tsc --noEmit` | Type-check the project |

Test commands are provided for reproducibility; no current pass rate or coverage is claimed.

### Authentication and demo mode

Login, registration with email verification, password recovery and cookie-based session refresh are implemented. Credentials and verification codes are not persisted in browser storage.

For an optional prefilled demo login, configure `NEXT_PUBLIC_DEMO_LOGIN_ENABLED`, `NEXT_PUBLIC_DEMO_EMAIL` and `NEXT_PUBLIC_DEMO_PASSWORD` in the ignored local environment file. Provision the account on the backend first. These public client-side values are intentionally visible: use only a dedicated non-admin demo account, never personal or privileged credentials. The example configuration disables demo mode. Login still requires an explicit submission and real backend authentication.

### Project layout

~~~text
src/
├── app/                     Application routes
├── api/                     Thin API functions
├── hooks/                   Query keys, caching and invalidation
├── components/              UI primitives, shared blocks and feature modules
├── design-system/           Design guidance and tokens
└── lib/ providers/ routes/ types/ validation/ utils/
docs/                        Architecture, API contracts and decision logs
openspec/                    Feature specifications and implementation plans
~~~

See [CLAUDE.md](CLAUDE.md) for project conventions and OpenSpec workflow.
