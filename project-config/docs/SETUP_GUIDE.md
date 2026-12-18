# Windows setup

These steps match a machine with Python 3.12 and PostgreSQL 16. Commands use PowerShell. Run them from the repository root unless a step says otherwise.

## 1. Frontend

```powershell
pnpm install
pnpm dev
```

The site is at `http://localhost:8443/`. This is unchanged and does not need the API.

## 2. Backend virtual environment


```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements\development.txt
copy .env.example .env
```

If PowerShell blocks activation, run this once for your user and then activate again:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Edit `backend\.env`. Replace `SECRET_KEY` with a long random string if you want, and set a real database password. Keep `DEBUG` out of the production decision: starting `config.settings.production` forces debug off.

Generate a secret in the same virtual environment:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(64))"
```

## 3. PostgreSQL

PostgreSQL has to be running on port 5432. Confirm with:

```powershell
& "C:\Program Files\PostgreSQL\16\bin\pg_isready.exe"
```

Create a role and database with the postgres superuser. This prompt asks for the superuser password chosen when PostgreSQL was installed. The commands below do not know that password.

```powershell
& "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -h localhost
```

```sql
CREATE USER portfolio WITH PASSWORD 'choose-a-password';
CREATE DATABASE portfolio OWNER portfolio;
\q
```

Put the same password in `DATABASE_URL` inside `backend\.env`:

```text
DATABASE_URL=postgres://portfolio:choose-a-password@localhost:5432/portfolio
```

If the password contains `@`, `:`, or `/`, percent-encode it in the URL. Otherwise use the `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, and `DB_PORT` variables and delete `DATABASE_URL`.

## 4. Checks and the server

From `backend/` with the virtual environment active:

```powershell
python manage.py check
python manage.py check --deploy --settings=config.settings.production
python manage.py runserver
```

The production check reads the same `.env` unless you override variables in the shell. A development `.env` fails that check on purpose until `SECRET_KEY`, `ALLOWED_HOSTS`, `FRONTEND_URL`, and the origin lists meet the production rules. For a local production check without editing `.env`, set them in the shell:

```powershell
$env:DJANGO_SETTINGS_MODULE = "config.settings.production"
$env:DEBUG = "False"
$env:SECRET_KEY = "paste-a-real-50-plus-character-secret"
$env:ALLOWED_HOSTS = "portfolio.example"
$env:FRONTEND_URL = "https://portfolio.example"
$env:CORS_ALLOWED_ORIGINS = "https://portfolio.example"
$env:CSRF_TRUSTED_ORIGINS = "https://portfolio.example"
python manage.py check --deploy
Remove-Item Env:DJANGO_SETTINGS_MODULE, Env:DEBUG, Env:SECRET_KEY, Env:ALLOWED_HOSTS, Env:FRONTEND_URL, Env:CORS_ALLOWED_ORIGINS, Env:CSRF_TRUSTED_ORIGINS
```

Clearing the variables matters. This PowerShell session would otherwise keep the production secret and settings module for the next command.

Do not use production settings with `runserver` on this machine. They redirect to HTTPS.

## 5. Health check

`runserver` checks applied migrations before it listens. If the role, password, or database name is wrong, it prints `OperationalError` and does not serve HTTP. Correct `backend\.env` and start it again.

Once the server is listening:

```powershell
Invoke-RestMethod http://127.0.0.1:8000/api/v1/health/
```

A reachable database returns `status` `ok` and `database` `ok`. If PostgreSQL later refuses the connection, the same URL returns HTTP 503, `status` `degraded`, and `database` `unavailable`. The body does not include the PostgreSQL error.

Django admin, with no user created yet, is at `http://127.0.0.1:8000/django-admin/`.

## 6. Formatting

From `backend/`:

```powershell
ruff check .
black --check .
```

## Troubleshooting

- `SECRET_KEY must be set` means `backend\.env` is missing or was not loaded. The file must sit next to `manage.py`.
- `DATABASE_URL must start with postgres://` means the URL scheme is wrong. `sqlite://` is not accepted.
- `runserver` exits with `password authentication failed for user "portfolio"`: PostgreSQL is up and the role exists, but `DATABASE_URL` still has the placeholder password. Set the password you chose in step 3.
- Health returns `unavailable` while `pg_isready` says the server is up: the process started, then the user, password, or database name stopped matching a role PostgreSQL will accept.
- Port 8000 is already taken: `python manage.py runserver 8001` and use that port in the health URL.
