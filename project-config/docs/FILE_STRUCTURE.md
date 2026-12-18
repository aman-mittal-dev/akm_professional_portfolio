# File structure

The React app remains at the repository root. This list covers the backend foundation and the docs added with it. Existing frontend files were not moved.

## Repository root

| Path | Responsibility |
|---|---|
| `src/` | Existing React portfolio and admin studio. Still uses mock state. |
| `package.json` | Frontend dependencies and Vite scripts. |
| `vite.config.ts` | Vite, Tailwind, and Figma Make plugins. Dev server port 8443. |
| `index.html` | HTML shell. Figma comment slots fill the title and language. |
| `.figma/` | Figma Make site configuration and preview helpers. |
| `README.md` | How to start the frontend and the backend, and what is unfinished. |
| `.gitignore` | Ignores local env files, Python caches, virtualenvs, media, and frontend build output. Re-includes `.env.example`. |
| `.github/workflows/ci.yml` | Installs backend dependencies, runs Ruff, Black, and Django's system checks. It does not deploy. |

## `backend/`

| Path | Responsibility |
|---|---|
| `manage.py` | Django commands. Defaults to development settings. |
| `.env.example` | Placeholder environment contract. Commit this. |
| `.python-version` | Pins local Python to 3.12. |
| `pyproject.toml` | Black, Ruff, pytest, and mypy configuration. |
| `requirements/base.txt` | Runtime packages shared by every environment. |
| `requirements/development.txt` | Base plus test and lint tools. |
| `requirements/production.txt` | Base plus gunicorn for a Linux host. Not for Windows. |

## `backend/config/`

| Path | Responsibility |
|---|---|
| `settings/env.py` | Loads `.env` and parses database and list settings. |
| `settings/base.py` | Shared apps, middleware, database, cookies, DRF defaults, and unused email/AWS slots. |
| `settings/development.py` | Local debug settings and the Vite origin defaults. |
| `settings/testing.py` | pytest settings. PostgreSQL stays the engine. |
| `settings/production.py` | Fails closed on weak secrets, wildcards, and HTTP origins. |
| `settings/__init__.py` | Documents the three modules and imports none of them. |
| `urls.py` | Health route and Django admin at `/django-admin/`. |
| `health.py` | Database readiness response without leaking driver errors. |
| `wsgi.py` | Production WSGI entry. |
| `asgi.py` | Production ASGI entry. No websocket routes. |

## `backend/apps/`

Each app has `apps.py`, `__init__.py`, and `models.py`. The model modules document the Phase 3 shape and declare no models, so this phase creates no migrations.

| App | Future responsibility |
|---|---|
| `accounts` | Session authentication and the operator account. No public signup. |
| `projects` | Case studies, slug, image, technologies, publishing, confidentiality. |
| `skills` | Skill groups and individual skills. |
| `experience` | Roles, dates, current-position flag, public versus private detail. |
| `research` | Engineering notes, slug, body, draft and published states. |
| `content` | About copy, hero and footer settings, social links. |
| `media` | Validated uploads and the active resume. |
| `contact` | Stored messages, hidden from public APIs, rate limited. |

## `docs/`

| Path | Responsibility |
|---|---|
| `ARCHITECTURE.md` | How the two processes are split and how a health request is handled. |
| `SECURITY.md` | Secrets, cookies, CORS, HTTPS, and the controls that are still absent. |
| `SETUP_GUIDE.md` | Windows install, database creation, and check commands. |
| `FILE_STRUCTURE.md` | This map. |
| `DEVELOPMENT_LOG.md` | Decisions, checks that were run, and open issues. |

`API_DOCUMENTATION.md`, `DATABASE_SCHEMA.md`, and `DEPLOYMENT.md` are not written yet. They would describe endpoints, tables, and a deploy that do not exist.
