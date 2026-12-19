# Architecture

This repository is a monorepo. The React app lives under `frontend/` and Django lives under `backend/`.

## Current runtime

```text
Browser
  |
  +-- Vite :8443
  |     React public site and /admin studio
  |     ContentProvider loads published content from the API
  |     NotificationProvider surfaces API status codes and messages
  |     Local mock content is used only when the API is unreachable
  |
  +-- Django :8000
        GET  /api/v1/health/
        GET  /api/v1/site/
        GET  /api/v1/projects/
        GET  /api/v1/experience/
        GET  /api/v1/skills/
        GET  /api/v1/notes/
        POST /api/v1/contact/
        GET  /django-admin/
```

The public React pages call the versioned API on load. Contact form submissions `POST` to `/api/v1/contact/`. Admin studio mutations still update local React state until admin auth and write endpoints are wired from the studio UI.

## Settings

`DJANGO_SETTINGS_MODULE` selects the environment.

| Module | Use |
|---|---|
| `config.settings.development` | Local `runserver`. DEBUG is always on. |
| `config.settings.testing` | pytest. Same PostgreSQL engine, fast password hasher. |
| `config.settings.production` | Deployed process. DEBUG is always off. |
