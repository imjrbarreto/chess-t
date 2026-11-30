# EloMetrics Frontend

## Project overview

EloMetrics is a chess training platform for coaches who organize classrooms, manage students, and share interactive chess studies. This repository contains the React frontend. The interface is in Spanish and uses **Aulas** for classrooms and **Estudios** for studies.

## Main features

- Register, sign in, and view a dashboard of accessible classrooms and personal studies.
- Create and manage classrooms, filter them by status, and manage membership according to the owner, coach, student, and viewer roles.
- Create personal studies with a title, category, description, and resource link. Search studies by title and filter them by category.
- Link studies to classrooms, submit and review study responses according to classroom permissions, and download classroom studies as PDFs.
- Add and inspect PGN games, step through moves on an interactive board, flip the board, and run on-demand Stockfish analysis in the browser.

## Screenshots

Screenshots show the Spanish interface running with sample data.

| Dashboard | Interactive study |
| --- | --- |
| ![Dashboard with classroom counts and lists of studies and classrooms](docs/screenshots/dashboard.png) | ![Study with a PGN game list, chessboard, Stockfish analysis, and move notation](docs/screenshots/study.png) |

## Technology stack

| Area | Tools |
| --- | --- |
| Application | React, TypeScript, React Router |
| Build and styling | Vite, Tailwind CSS, Lucide React, Fontsource |
| API access | TanStack Query, Axios, Orval |
| Chess | chess.js, react-chessboard, Stockfish WebAssembly in a Web Worker |
| Testing and linting | Vitest, jsdom, React Testing Library, MSW, ESLint |

## Prerequisites

- Node.js 24.x and npm. The repository was verified with Node.js 24.7.0.
- A reachable EloMetrics API for registration, sign-in, and other application features.

## Installation and setup

From the frontend repository root, install the dependencies from the lockfile.

```sh
npm ci
```

Create a `.env.local` file with the API base URL described below, then start the development server.

```sh
npm run dev
```

Open the URL printed by Vite.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Base URL for the backend API, including its version prefix. |

For the backend's documented local setup, use this value in `.env.local`.

```dotenv
VITE_API_URL=http://127.0.0.1:8000/api/v1
```

Vite exposes `VITE_` variables in the browser bundle. Keep this value limited to the API URL.

## Backend API integration

The frontend calls the versioned Laravel API through the Axios instance in [`src/api/axios.ts`](src/api/axios.ts). Laravel Passport issues Bearer tokens. The frontend stores the access token in browser session storage and attaches it to authenticated requests to the configured API origin. TanStack Query manages fetching, mutation state, and cache invalidation.

When serving the frontend and API from different origins, the backend must allow the frontend origin through its CORS configuration. The [OpenAPI specification](api-docs.json) describes the endpoints and response schemas used by the frontend.

## OpenAPI client generation with Orval

Orval reads the checked-in [`api-docs.json`](api-docs.json) using [`orval.config.ts`](orval.config.ts). It generates TanStack Query hooks grouped by OpenAPI tag and TypeScript models under `src/api/generated/`. Requests use the custom Axios mutator.

After updating `api-docs.json` from the backend contract, regenerate the client from the repository root.

```sh
npm run api:generate
```

Make contract changes in the source specification and regenerate the client.

## Testing and code quality

Tests run in jsdom. React Testing Library exercises UI behavior, and MSW intercepts API requests so the suite can run without a live backend. Set `VITE_API_URL` in `.env.local` so the client and mock handlers use the same base URL.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Vitest suite once. |
| `npm run test:watch` | Run Vitest in watch mode. |
| `npm run lint` | Check the repository with ESLint. |

## Production build

Set `VITE_API_URL` to the deployment's API base URL before building. The build runs TypeScript checks and writes the Vite output to `dist/`.

```sh
npm run build
npm run preview
```

Use `npm run preview` to inspect the production build locally. Configure the production host to serve `index.html` for client-side routes so direct links to classrooms and studies work.

## Project structure

```text
api-docs.json                  OpenAPI contract
orval.config.ts                API client generation settings
vite.config.ts                 Vite and Vitest configuration
docs/screenshots/              README screenshots
public/                        Static assets
src/
  api/                         Axios integration and generated API client
    generated/                 Orval hooks and models
  auth/                        Authentication and protected routes
  components/                  Shared UI and chess viewer components
  features/
    training-sessions/         Study filters, forms, and PGN workflows
    workspaces/                Classroom, membership, and linked-study workflows
  hooks/                       Stockfish integration
  layouts/                     Authentication and application layouts
  lib/                         Shared TanStack Query configuration
  pages/                       Route-level screens and integration tests
  test/                        Test setup, providers, and MSW mocks
  App.tsx                      Route definitions
  index.css                    Global styles and design tokens
  main.tsx                     Application entry point
```

## Backend repository

The Laravel API and its setup instructions are maintained in the [EloMetrics API repository](https://github.com/imjrbarreto/api-elometrics).

## Author

[Jaime Romero Barreto](https://github.com/imjrbarreto)
