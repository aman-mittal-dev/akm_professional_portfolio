# Development log

## Phase 1 — audit

The frontend is a single React tree. `ContentProvider` clones `mockPortfolioContent` into memory. Refreshing the browser restores the mock data. `src/services/api.ts` is unused. Admin login accepts any password.

Approved layout: keep the React app at the repository root and add `backend/`, `docs/`, and `.github/` beside it.

Approved schema direction: start from the TypeScript models, then normalize them. Extensions already agreed, and not built yet, are project slugs and featured images, skill rows inside groups, experience dates, note bodies, real uploads, and stored contact messages.

## Phase 2 — backend foundation

Django is configured as a package at `backend/config` with apps under `backend/apps`. No domain models and no migrations were created.

### Decisions

- **PostgreSQL only.** Settings raise `ImproperlyConfigured` when the URL is missing or is not Postgres. A silent SQLite database would let the app look healthy while hiding Postgres-specific behavior.
- **DEBUG belongs to the settings module.** `development.py` forces it on. `production.py` forces it off and refuses a truthy `DEBUG` environment value.
- **WSGI defaults to production settings.** `manage.py` defaults to development. A process manager that forgets `DJANGO_SETTINGS_MODULE` should not land on the debug module.
- **DRF defaults to `IsAdminUser`.** New endpoints stay private until they opt into public reads.
- **CSRF cookie is readable by script.** Session authentication from the Vite app needs `X-CSRFToken`. The session cookie stays `HttpOnly`.
- **Django admin is at `/django-admin/`.** `/admin` remains the React studio.
- **Custom user model is deferred, migrations are not applied.** Changing `AUTH_USER_MODEL` after the first migration is expensive. Phase 2 therefore does not run `migrate`. The accounts app must decide the user model before that command is used.
- **AWS and email variables are parsed and unused.** Later phases should not invent a second set of names. Empty `EMAIL_HOST` in production logs a warning and leaves mail on the console backend.
- **Health errors are generic.** The JSON body says the database is unavailable and omits the driver message.
- **HSTS preload stays off.** Include-subdomains is on for a year. Preload can be enabled after HTTPS has been stable.

### Checks

Run locally on 22 Nov 2026 from `backend/` with the project virtualenv:

- `ruff check .` passed.
- `black --check .` passed.
- `python manage.py check` passed on `config.settings.development`.
- `python manage.py check --deploy` passed on `config.settings.production` with a non-placeholder secret, HTTPS origins, and `DEBUG=False`. Django still prints `security.W021` because `SECURE_HSTS_PRELOAD` is intentionally left off.

GitHub Actions itself was not executed from this machine. The workflow file runs the same Ruff, Black, and Django check commands. `backend/.env` was created from `.env.example` for local startup and is gitignored. The `portfolio` database role is still not created, so the health endpoint stays degraded until PostgreSQL credentials work.

### Open issues

- PostgreSQL is listening on port 5432 and already has a `portfolio` role. `backend/.env` was created from the placeholder password, and `runserver` stopped with `password authentication failed` before it could listen. Replace that password with the one used when the role was created. The health URL can only report `unavailable` after the process is already running.
- Frontend mock data, including confidential-looking case-study text, is still shipped to the browser.
- CI does not install frontend dependencies or run tests. There is no test suite yet.
- mypy is configured and not part of the required check until the model layer exists.


## Frontend API wiring

Public pages load portfolio content through `frontend/src/api/portfolio.ts` and map Django responses into the existing React content shapes. Contact form posts to `POST /api/v1/contact/`. API status codes and messages are shown as toast notifications via `NotificationContext`. When the backend is offline, the app falls back to `mockContent` so the UI stays usable.

Scaffolding comments and third-party generator markers were removed so the project reads as a standalone React + Django portfolio.
