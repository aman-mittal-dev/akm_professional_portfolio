# Professional Portfolio

Personal portfolio site with a React frontend and a Django REST API.

The frontend loads published content from the backend API. When the API is unavailable, it falls back to local sample data so the UI remains usable during development. API responses (status codes and messages) surface as frontend notifications.

## Stack

- Frontend: React 19, Vite, Tailwind CSS v4, TypeScript
- Backend: Python 3.12, Django, Django REST Framework
- Database: PostgreSQL

## Run the frontend

```bash
cd frontend
pnpm install   # or npm install
pnpm dev
```

Open `/` for the portfolio and `/admin` for the content studio.

Optional environment variable:

```bash
# frontend/.env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

## Run the backend

See [project-config/docs/SETUP_GUIDE.md](project-config/docs/SETUP_GUIDE.md) for full setup.

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .\.venv\Scripts\Activate.ps1
python -m pip install -r requirements/development.txt
cp .env.example .env
python manage.py migrate
python manage.py runserver
```

Health check: `http://127.0.0.1:8000/api/v1/health/`

## API surface used by the frontend

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/site/` | About, site settings, social links |
| GET | `/api/v1/projects/` | Published projects |
| GET | `/api/v1/experience/` | Published experience |
| GET | `/api/v1/skills/` | Published skill groups |
| GET | `/api/v1/notes/` | Published engineering notes |
| POST | `/api/v1/contact/` | Contact form submissions |

Each call returns a status code and message that the frontend can display.

## Documentation

- [project-config/docs/ARCHITECTURE.md](project-config/docs/ARCHITECTURE.md)
- [project-config/docs/SECURITY.md](project-config/docs/SECURITY.md)
- [project-config/docs/FILE_STRUCTURE.md](project-config/docs/FILE_STRUCTURE.md)
- [project-config/docs/SETUP_GUIDE.md](project-config/docs/SETUP_GUIDE.md)
- [project-config/docs/DEVELOPMENT_LOG.md](project-config/docs/DEVELOPMENT_LOG.md)
