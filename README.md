# Life Dashboard

A personal analytics dashboard that aggregates and visualizes daily health and productivity data in real time.

## Features

- **Steps & Activity** — daily step count, active minutes, calories, and distance with 7-day trend chart
- **Sleep** — duration and quality score for last night plus a 7-day history
- **Focus time** — deep work session timeline with in-progress indicator
- **Wellness score** — composite metric (activity 35%, sleep 35%, focus 30%) with sparkline
- **Live integrations** — Toggl Track, Fitbit, and Oura Ring; falls back to realistic time-aware demo data when no APIs are connected

## Tech stack

React 18 · TypeScript · Vite · Tailwind CSS · Recharts · React Query · shadcn-ui components

## Getting started

```bash
npm install
npm run dev
```

## Connecting integrations

Click **Integrations** in the dashboard header. All tokens are stored in `localStorage` only — nothing is sent to a server.

| Source | Auth method | What it provides |
|---|---|---|
| **Toggl Track** | API token from profile settings | Focus sessions, deep work time |
| **Fitbit** | OAuth 2.0 PKCE (no backend needed) | Steps, calories, sleep |
| **Oura Ring** | Personal access token | Sleep stages, readiness, activity |

### Fitbit setup

1. Create a free **Personal** app at [dev.fitbit.com](https://dev.fitbit.com/apps/new)
2. Set the OAuth 2.0 callback URL to `http://localhost:5173` (or your deployed URL)
3. Paste your **Client ID** in the Integrations drawer and click **Authorize with Fitbit**

## Project structure

```
src/
├── lib/dashboard/      # API services (Fitbit, Toggl, Oura) + mock data
├── hooks/              # React Query data hook
├── components/
│   ├── dashboard/      # KPICard, charts, timeline, score, integrations drawer
│   └── ui/             # Minimal UI primitives (Button, Input, Sheet, …)
└── pages/Dashboard.tsx # Root page
```
