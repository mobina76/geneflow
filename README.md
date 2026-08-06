# GeneFlow

GeneFlow is a production-oriented bioinformatics research and biological sample management platform. This repository contains a polished Angular scientific SaaS/PWA, a local DNA Sequence Analyzer, and an ASP.NET Core modular-monolith API foundation with authentication and owner-scoped research projects.

## Current scope

The frontend currently includes:

- A responsive product landing page and application shell
- Dark and light themes with desktop and mobile navigation
- Mock-data dashboards, research projects, and biological samples
- A browser-local DNA Sequence Analyzer supporting FASTA, canonical DNA, and IUPAC ambiguous bases
- Summary-only local analysis history; raw sequences are not persisted or uploaded
- Installable PWA metadata, local GeneFlow icons, update UX, and offline application shells

The backend implements the initial vertical slice only:

- User registration and JWT login
- Role-based authorization
- Creating and retrieving owner-scoped research projects
- PostgreSQL persistence through Entity Framework Core migrations
- Validation, Problem Details responses, OpenAPI, CORS, and structured logging

The remaining GeneFlow domains are intentionally not implemented yet.

## Repository structure

- `apps/web` — Angular 22 standalone application using signals, RxJS where asynchronous streams are appropriate, strict TypeScript, SCSS, lazy routes, and Angular service worker support.
- `apps/api` — ASP.NET Core 10 pragmatic modular monolith. Feature modules own their endpoints, contracts, validation, and entities while sharing one EF Core PostgreSQL context.
- `tests` — backend validation tests. Frontend specifications live beside their components and utilities.

The modular monolith keeps deployment and transactions straightforward while preserving clear feature boundaries. JWTs carry role claims, API failures use Problem Details with trace IDs, passwords are BCrypt hashes, and projects are owner-scoped.

## Prerequisites

- Node.js `^22.22.3`, `^24.15.0`, or `^26.0.0`
- npm 10 or newer
- .NET SDK 10
- Git
- PostgreSQL 17, either local or through Docker
- Docker with Compose only when using the containerized workflow

## Frontend setup

```powershell
cd apps/web
npm install
npm start -- --host 0.0.0.0
```

Open `http://localhost:4200`. The mock-data frontend and DNA analyzer do not require the API.

Production verification:

```powershell
npm run build
npm test
node tools/serve-production.mjs dist/web/browser 4300
```

Open `http://localhost:4300` to test the production service worker. Service workers require a secure context; localhost is treated as secure, while plain HTTP on a LAN address generally is not.

## API and PostgreSQL setup

Copy `.env.example` to `.env` and replace both placeholder secrets. `.env` and private certificate formats are ignored by Git.

Containerized setup:

```powershell
docker compose up --build
```

Swagger is available at `http://localhost:8080/swagger` in Development.

For development without Docker, start PostgreSQL, provide `ConnectionStrings__Default` and `Jwt__Key` through environment variables or .NET user secrets, then run:

```powershell
dotnet restore GeneFlow.slnx
dotnet build GeneFlow.slnx
dotnet test GeneFlow.slnx
dotnet ef database update --project apps/api
dotnet run --project apps/api
```

Database migration execution is intentionally explicit so concurrent production instances do not attempt schema changes during startup.

## Configuration and security

- Never commit `.env`, credentials, JWT signing keys, certificates, or production connection strings.
- Repository configuration contains empty values or documented local placeholders only.
- Production deployments should supply secrets through a secret manager.
- The service worker caches versioned application files and local visual assets, not API responses or raw DNA sequences.
- The DNA analyzer is an educational and research utility, not a diagnostic medical tool.

## Architecture decisions

- PostgreSQL is the system of record; the initial migration creates users and owner-scoped projects.
- The API remains a modular monolith rather than introducing premature microservices.
- Frontend mock repositories are replaceable by future API-backed implementations.
- Sequence parsing and analysis are pure typed utilities separated from Angular UI code.
- Access tokens use browser storage in the initial API-connected SPA foundation. A hardened production authentication iteration should consider secure HTTP-only cookies and refresh-token rotation.
- No analytics, tracking scripts, remote images, or remote fonts are included.

## License

GeneFlow is available under the [MIT License](LICENSE).
