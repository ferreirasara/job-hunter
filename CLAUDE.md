# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Job Hunter is a personal job-search dashboard: scrapers collect listings from many job boards, a regex analyzer tags and scores them, they are stored in PostgreSQL, and a React UI is used to review and track them. It is an npm workspaces monorepo with two projects, `job-hunter-api` and `job-hunter-app`, and the code they share, `job-hunter-shared`; the root also holds Prettier and the pre-commit hook. There is a single `package-lock.json`, in the root: add dependencies with `npm install <package> -w <project>`, from the root.

## Commands

Run from the root. Each root script delegates to the project's own script, with the project's folder as the working directory (the API loads `.env` from there).

```bash
npm install                            # all projects
npm start                              # API and app together; if one stops, so does the other
npm run start:api                      # Express on http://localhost:8080 (ts-node, no watch)
npm run start:scrapers                 # all scrapers
npm run start:scrapers -- GREENHOUSE   # one platform (JobPlatform value)
npm run start:analyzer -- update-jobs  # a maintenance task is required (see index.analyzer.ts)
npm run start:app                      # Vite on http://localhost:3000
npm run build                          # all; build:api (tsc), build:app (tsc && vite build) and build:shared for one
npm test                               # Jest (API)
npm test -- src/analyzer/regex.test.ts # single file
npm test -- -t "isUnwantedJob"         # tests matching a name
```

The app has no test script, and Vitest is not installed despite the `test` block in `vite.config.ts`.

CI (`.github/workflows/main.yml`) runs the format check, lint and build, and the API tests, on Node 24. The API needs Node 22.12 or newer, since `puppeteer` is ESM-only.

### Lint and formatting

```bash
npm run format    # Prettier on the whole repository (format:check only verifies)
npm run lint      # ESLint on all projects, where warnings also fail (lint:fix to fix)
```

Prettier has a single version and config (`.prettierrc.json`), both in the root. ESLint has one flat config per project. `--fix` (and so the hook) removes unused imports; other unused code only fails the lint. The Husky pre-commit hook runs lint-staged, which uses the `.lintstagedrc.json` closest to each staged file.

## Environment

- `job-hunter-api/.env`: `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`, `SECRET_TOKEN`, optional `TELEGRAM_BOT_TOKEN`, and `DB_SYNCHRONIZE`. There are no migrations: the schema only follows entity changes when `DB_SYNCHRONIZE=true`.
- `job-hunter-app/.env`: `VITE_APP_API_BASE_URL`.

## Deploy

Both deploy from `main` and build from the root. The API is on Render, configured in its dashboard (the values are in the README; there is no `render.yaml`). The app is on Netlify, configured in `netlify.toml`. Renaming a root script or a project folder means updating both. Each one only deploys when a path in its filter changes (Included Paths on Render, `ignore` in `netlify.toml`), and both filters need `job-hunter-shared`.

## Architecture

### Scraping pipeline

`index.scrapers.ts` / `POST /run-scrapers` / `POST /import-job` → `scrapers/run.scrapers.ts` → one subclass of `ScraperInterface` per platform → `analyzeDescription` → `JobOpportunityController.insert`.

- Each subclass implements `getJobs()` (Puppeteer with stealth, or `fetchJson` for platforms with a JSON API: Inhire, Greenhouse, Sólides, and the listings of Gupy and Recrutei), calling the analyzer itself. The base class `saveJobs()` handles in-batch dedupe by title+company, `isUnwantedJob`, and insertion.
- `insert` treats a job as duplicate when company, title and `idInPlatform` match one created in the last 30 days.
- Unwanted jobs are still saved, flagged with `unwanted` and `unwantedReason`.
- Search targets are in `urls/urls.ts` and `constants/keywords.ts`. Inhire, Greenhouse and Recrutei list every job of a company, so only titles matching `DEV_TITLE_REGEX` are kept.
- Scrapers run sequentially, wired by hand as one `if` block each in `run.scrapers.ts`. `QUICKIN`, `BUSCO_JOBS`, `VAGAS` and `REMOTEROCKETSHIP` are commented out (the last two are blocked by Cloudflare).
- `index.scrapers.ts` imports `utils/logToFile.ts` first, which copies the process output to a new file in `job-hunter-api/logs` per run.
- `initialUrl` is how `/import-job` scrapes a single listing. `GupyScraper` and `SolidesScraper` intentionally ignore it and run their normal full scrape; this is expected behavior, not a bug.

### Analyzer

- `analyzer/regex.ts` maps each `JobSkill`, `JobBenefit`, type, hiring regime and seniority to a list of regexes; `ratings.ts`, in `job-hunter-shared`, gives each skill and benefit its score.
- Text is passed through `removeAccent` before matching, and descriptions are also lowercased (titles are not). Write regexes without accents and with the `i` flag.
- Defaults when nothing matches: `REMOTE`, `PJ`, `SENIOR`.
- The unwanted rules are personal preferences hardcoded in `isUnwantedJob` (`utils/utils.ts`), including requiring the `REACT` skill. Applied or discarded jobs are never flagged. The maintenance tasks keep flags toggled by hand: the app's button stores `unwantedReason` as `MANUAL`, and a flag without a reason (or the opposite) counts as manual too (`isUnwantedSetByHand`).
- Changing regexes, ratings or unwanted rules does not affect stored rows until `start:analyzer -- update-jobs` (or `update-unwanted-jobs`) is run.

### API

All routes are defined inline in `index.api.ts`, each comparing the `Authorization` header to `SECRET_TOKEN`. An invalid token returns 401, and every app hook must throw on `!response.ok`. Missing params still return HTTP 200 with only a `message` field. All database access goes through the static methods of `JobOpportunityController`; there is a single entity, `JobOpportunity`. `skills` and `benefits` are comma-separated strings.

`GET /jobs` also returns, per job, the regexes that matched (as strings), which the app uses to highlight the description.

### App

React Router pages (`/`, `/stats`, `/login`), one TanStack Query hook per API call in `hooks/`, and filters in a Zustand store persisted to localStorage (`filters-storage`). The secret token is kept in localStorage as `secret_token`. UI text is in Portuguese; Ant Design provides the components.

A new filter touches: `JobsFilters` (shared), `INITIAL_FILTERS_STATE`, the store, `useGetJobs` (query key and query string), `FiltersDrawer`, the param parsing in `index.api.ts`, and `getAllJobsWithFilter`.

### Shared code

`job-hunter-shared` holds what both projects need: the enums (`enums.ts`), the skill and benefit ratings (`ratings.ts`), the types of `GET /jobs` and `GET /stats` (`api.ts`) and `formatDateHour`. Import from `job-hunter-shared`, without redefining or re-exporting. It can't use Node or DOM APIs. Types used by a single project stay in its own `src/@types/types.ts`.

- Its `exports` serve two formats: the app (`import`) gets the TypeScript source, compiled by Vite, and the API (`require`) gets the CommonJS in `build/`, since production runs on plain `node`. The API's `pre*` scripts compile it; running `jest` or `ts-node` directly does not.
- `Job` and `JobsResponse` take the type of the dates: `Date` in the API, `string` (default) in the app, after the JSON.
- The `JobOpportunity` entity implements `Job`, and the ratings are a `Record` of the enums, so a missing column or rating fails the build.

Adding a platform means: the `JobPlatform` enum, a scraper class, its block in `run.scrapers.ts`, and its URLs in `urls/urls.ts`.

## Docs

Keep the root `README.md` in step with routes, commands and environment variables. The READMEs inside each project are unedited templates.
