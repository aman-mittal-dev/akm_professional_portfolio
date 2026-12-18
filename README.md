# Professional Portfolio

Personal portfolio site with a React frontend and a Django API.

The frontend is the existing Figma Make app and stays at the repository root. The backend lives in `backend/`. Public pages still read in-memory mock content. The API foundation is in place; models, authentication, and frontend wiring are not.

## Stack

- Frontend: React 19, Vite, Tailwind CSS v4, TypeScript
- Backend: Python 3.12, Django, Django REST Framework
- Database: PostgreSQL

## Run the frontend

The Vite server is expected on port 8443.

```powershell
pnpm install or npm install -g pnpm
pnpm dev
```

Open `/` for the portfolio and `/admin` for the content studio. Admin login is still a prototype and does not authenticate.

## Run the backend

Windows steps, including the PostgreSQL role and database, are in [docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md).

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements\development.txt
copy .env.example .env
python manage.py check
python manage.py runserver
```

Health check: `http://127.0.0.1:8000/api/v1/health/`

`manage.py check` does not open a database connection, so it can pass before PostgreSQL is ready. `runserver` does connect, and it will not listen until the role and password in `DATABASE_URL` are accepted. After that, `GET /api/v1/health/` returns `"database": "ok"`, or HTTP 503 with `"database": "unavailable"` if the connection fails later.

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [docs/SECURITY.md](docs/SECURITY.md)
- [docs/FILE_STRUCTURE.md](docs/FILE_STRUCTURE.md)
- [docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md)
- [docs/DEVELOPMENT_LOG.md](docs/DEVELOPMENT_LOG.md)

## What is not done

Database models, admin authentication, CRUD APIs, uploads, contact persistence, and replacing the frontend mock state. See the development log before treating any of those as available.
# akm_professional_portfolio
