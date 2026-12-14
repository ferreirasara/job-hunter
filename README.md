# Job Hunter

Job Hunter is a personal job-search dashboard that collects job listings from multiple platforms, analyzes them for skills and benefits, stores them in PostgreSQL, and provides a React UI for reviewing, filtering, applying, discarding, and tracking opportunities.

The repository is an npm workspaces monorepo with two TypeScript projects and the code they share:

- `job-hunter-api`: Express API, PostgreSQL persistence with TypeORM, job scrapers, and job analysis.
- `job-hunter-app`: Vite + React frontend for browsing jobs and viewing application statistics.
- `job-hunter-shared`: enums, skill and benefit ratings, and the types of the API requests and responses.

## Features

- Scrapes job opportunities from multiple job boards.
- Detects skills, benefits, job type, hiring regime, seniority, and ratings from job descriptions.
- Stores opportunities in PostgreSQL and avoids saving duplicates.
- Filters and sorts jobs by platform, type, hiring regime, skills, benefits, title, company, seniority, rating, and status.
- Tracks applied, discarded, and recused jobs.
- Tracks number of interviews and tests for applied jobs.
- Displays statistics by platform, company, rating, job type, hiring regime, skills, and benefits.
- Protects API access with a shared secret token.

## Tech Stack

- Node.js
- TypeScript
- Express
- PostgreSQL
- TypeORM
- Puppeteer
- Jest
- React
- Vite
- Ant Design
- TanStack Query
- Zustand
- Recharts

## Project Structure

```text
.
|-- job-hunter-api/     # Backend API, scrapers, analyzer, database entities
|-- job-hunter-app/     # Frontend React application
|-- job-hunter-shared/  # Enums, ratings and API types used by both
|-- netlify.toml        # Frontend deploy
|-- package.json        # npm workspaces, commands, Prettier and the pre-commit hook
|-- LICENSE
`-- README.md
```

## Prerequisites

- Node.js 22.12 or newer and npm
- PostgreSQL
- A PostgreSQL database created for the app

## Installation

From the repository root:

```bash
npm install
```

The projects are npm workspaces, so this single command installs the dependencies of all of them, with one `package-lock.json` in the root. It also sets up a pre-commit hook that runs ESLint (with `--fix`) and Prettier on the staged files. The commit is blocked if a lint error remains.

To add a dependency to one of the projects, also from the root:

```bash
npm install <package> -w job-hunter-api
```

All the commands below run from the root.

## Backend Setup

Create `job-hunter-api/.env`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=job_hunter
SECRET_TOKEN=your_secret_token
DB_SYNCHRONIZE=true
```

The project has no migrations, so `DB_SYNCHRONIZE=true` is what creates the tables on an empty database and applies entity changes. Schema synchronization can drop data, so remove the variable once the schema is up to date.

Optional Telegram notifications can be enabled with:

```env
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
```

Start the API:

```bash
npm run start:api
```

The API runs at:

```text
http://localhost:8080
```

## Frontend Setup

Create `job-hunter-app/.env`:

```env
VITE_APP_API_BASE_URL=http://localhost:8080
```

Start the frontend:

```bash
npm run start:app
```

Vite will print the local URL, usually:

```text
http://localhost:3000
```

To start the API and the frontend together, in a single terminal (Ctrl+C stops both):

```bash
npm start
```

When you open the app, sign in with the same value configured as `SECRET_TOKEN` in the API `.env` file.

## Common Commands

From the repository root:

```bash
# API and app
npm start                # Start both in development mode

# API
npm run start:api        # Start the API in development mode
npm run start:api:prod   # Start the compiled API (after build:api)
npm run start:scrapers   # Run all job scrapers
npm run start:scrapers -- GREENHOUSE   # Run a single platform
npm run start:analyzer -- update-jobs  # Re-run job analysis on stored jobs
npm run build:api        # Compile TypeScript
npm test                 # Run Jest tests

# App
npm run start:app        # Start Vite dev server
npm run build:app        # Type-check and build for production
npm run preview:app      # Preview the production build locally

# All projects
npm run build            # Build everything
npm run build:shared     # Compile job-hunter-shared
npm run lint             # Check linting
npm run lint:fix         # Fix linting issues
npm run format           # Format the whole repository with Prettier
npm run format:check     # Check formatting without changing files
```

The API uses the compiled `job-hunter-shared`, and its scripts compile it before running, so `build:shared` is rarely needed by hand. With the API already running, restart it to pick up a change. The app reads the TypeScript source directly.

Each `start:scrapers` run also saves its output to a new file in `job-hunter-api/logs` (ignored by git), named with the date and time it started. Runs triggered through the API are not saved there.

Any script of a single project can be run with `-w`, for example `npm run lint -w job-hunter-app`. The commands also work from inside each project's folder, using that project's own script names.

## Deployment

Both services build from the repository root, where the lockfile is, and deploy from `main`.

### API (Render)

Configured in the Render dashboard (Settings):

| Setting                        | Value                                                                                                             |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Root Directory                 | (empty)                                                                                                           |
| Build Command                  | `npm ci -w job-hunter-api --include-workspace-root && npx puppeteer browsers install chrome && npm run build:api` |
| Start Command                  | `npm run start:api:prod`                                                                                          |
| Build Filters > Included Paths | `job-hunter-api/**`, `job-hunter-shared/**`, `package.json`, `package-lock.json`                                  |

The variables from `job-hunter-api/.env` are set in the Environment tab. It also needs `PUPPETEER_CACHE_DIR=/opt/render/project/src/.cache/puppeteer`: Chrome is installed during the build, and Render only keeps files inside the project folder at runtime. Installing it in the start command would download it again every time the service wakes up.

### App (Netlify)

Configured in `netlify.toml`, which overrides the build settings in the Netlify UI. Only `VITE_APP_API_BASE_URL` is set in the UI.

## API Routes

All routes expect the secret token in the `Authorization` header and respond with `401` when it is missing or wrong. If `SECRET_TOKEN` is not set, every request is rejected.

```text
GET  /jobs                           List jobs with pagination, filters, sorting, skills, benefits, and ratings
POST /job/:uuid/applied              Set the applied status
POST /job/:uuid/discarded            Set the discarded status
POST /job/:uuid/recused              Set the recused status
POST /job/:uuid/unwanted             Set the unwanted status
POST /job/:uuid/number-of-interviews Set the number of interviews
POST /job/:uuid/number-of-tests      Set the number of tests
GET  /stats                          Get dashboard statistics
POST /validate                       Validate the secret token
POST /run-scrapers                   Trigger all scrapers
POST /import-job                     Import a job from a platform and URL
```

`GET /jobs` requires `limit` and `page` query parameters.

`POST /import-job` expects `platform` and `url` in the body. For Gupy and Sólides the URL is not used: by design, the import runs that platform's full scrape. Vagas.com and Remote Rocketship are disabled (blocked by Cloudflare), so importing from them does nothing.

Example:

```bash
curl "http://localhost:8080/jobs?limit=10&page=0" \
  -H "Authorization: your_secret_token"
```

## Customization

Scrapers live in:

```text
job-hunter-api/src/scrapers
```

Search URLs live in:

```text
job-hunter-api/src/urls/urls.ts
```

Search keywords, and the title filter for the platforms that list every job of a company, live in:

```text
job-hunter-api/src/constants/keywords.ts
```

Analyzer regex rules, and the ratings of skills and benefits, live in:

```text
job-hunter-api/src/analyzer/regex.ts
job-hunter-shared/src/ratings.ts
```

Update those files to add job platforms, change search targets, or tune how skills and benefits are detected and scored.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

## Contact

- Email: ferreirasara1501@gmail.com
- LinkedIn: [Sara Ferreira](https://www.linkedin.com/in/ferreirasara1501)
