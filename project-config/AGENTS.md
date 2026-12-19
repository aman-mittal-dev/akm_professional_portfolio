# Professional Portfolio

React + Vite + Tailwind CSS frontend paired with a Django REST API backend.

## Development server

```bash
cd frontend
pnpm install
pnpm dev
```

Vite defaults to port 8443. The backend is expected on `http://127.0.0.1:8000`.

## Project structure

- `frontend/src/main.tsx` — React entry; mounts the public site or `/admin`
- `frontend/src/App.tsx` — Public portfolio layout
- `frontend/src/admin/AdminApp.tsx` — Content studio UI
- `frontend/src/context/ContentContext.tsx` — Portfolio state; loads from the API with mock fallback
- `frontend/src/context/NotificationContext.tsx` — Toast notifications for API status/messages
- `frontend/src/api/client.ts` — Shared fetch helper (status, message, errors)
- `frontend/src/api/portfolio.ts` — Public portfolio and contact endpoints
- `frontend/src/api/mappers.ts` — Maps API payloads into frontend content shapes
- `frontend/src/types/index.ts` — Shared TypeScript models
- `frontend/src/data/mockContent.ts` — Offline/sample content used when the API is down
- `frontend/vite.config.ts` — Vite, React, Tailwind, `@` alias, optional `/api` proxy
- `backend/` — Django project, apps, and DRF routes under `/api/v1/`

## Dependencies

- Runtime: React 19 and React DOM 19
- Styling: Tailwind CSS v4 via `@tailwindcss/vite`
- Build: Vite 8, TypeScript 5.7, `@vitejs/plugin-react`

## API wiring

Set `VITE_API_BASE_URL` (default `http://127.0.0.1:8000/api/v1`). Every request reports HTTP status and a message through the notification layer so the UI can react to success and failure.
