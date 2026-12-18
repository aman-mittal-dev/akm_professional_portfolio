# Portfolio API

Django project for the portfolio CMS. The React app stays at the repository root and is not served by Django.

Local setup, including PostgreSQL on Windows, is in [../docs/SETUP_GUIDE.md](../docs/SETUP_GUIDE.md).

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements\development.txt
copy .env.example .env
python manage.py check
python manage.py runserver
```

`GET /api/v1/health/` reports whether this process can reach PostgreSQL. Domain APIs are not implemented.
