# Security

This describes the foundation that exists now. Authentication, upload validation, and contact throttling are not implemented.

## Secrets

`SECRET_KEY`, database credentials, CORS origins, and the optional AWS and email values come from the environment. `backend/.env.example` contains placeholders and is meant to be committed. `backend/.env` is ignored.

`python-dotenv` does not override variables already set in the process.

Production settings refuse to start when:

- `DEBUG` is set to a truthy value
- `SECRET_KEY` is shorter than 50 characters or still contains `change-me`, `replace-with`, or `placeholder`
- `ALLOWED_HOSTS` is empty or contains `*`
- `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS`, or `CSRF_TRUSTED_ORIGINS` is missing or not HTTPS

Development settings accept the placeholder secret so a new checkout can boot. Do not copy that value to a server.

## Cookies and CSRF

Session cookies are `HttpOnly` and `SameSite=Lax`. Production also marks session and CSRF cookies `Secure`.

The CSRF cookie is not `HttpOnly`. The browser admin has to read it and send `X-CSRFToken` on unsafe requests. CSRF middleware stays enabled. Nothing in the frontend is allowed to turn it off for convenience.

The session id must stay in the cookie. Later frontend work must not copy it into `localStorage`.

## CORS

`CORS_ALLOW_ALL_ORIGINS` is false. `CORS_ALLOW_CREDENTIALS` is true, which is only safe with an explicit origin list. Development defaults to the Vite origins on port 8443 when the environment list is empty. Production requires HTTPS origins and rejects `*`.

CORS is not authentication. A listed origin can send a browser request; it cannot manage content unless the session and permission checks pass.

## HTTPS

Production sets `SECURE_SSL_REDIRECT`, HSTS for one year including subdomains, nosniff, a same-origin referrer policy, and `X-Frame-Options: DENY`. `SECURE_PROXY_SSL_HEADER` trusts `X-Forwarded-Proto` so a TLS-terminating proxy can mark the request secure.

HSTS preload is off. Submitting a domain to the preload list is hard to undo and should wait until HTTPS has been stable.

The health path is the only production redirect exemption.

## Database

Credentials are not hardcoded. The connection uses PostgreSQL through `psycopg`. API responses from the health check do not include the driver exception.

No migrations have been applied. The default Django user model is still in place. A custom user, if one is added, has to land before the first migration.

## API default

Django REST Framework authenticates with the session and defaults to `IsAdminUser`. Public endpoints later have to set a more open permission on purpose. The health URL is a plain Django view, outside that default, because load balancers are anonymous.

## Not protected yet

There is no login rate limit, no password-reset flow, no upload content sniffing, and no contact-form throttle. The React `/admin` screen still accepts any password and stores edits in memory. Do not put real confidential project write-ups only in that screen and expect the backend to be hiding them: the backend does not store them yet, and the mock module still ships the current case-study text to the browser.
