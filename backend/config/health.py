"""Process and database readiness for load balancers and local checks.

The response intentionally omits exception text. PostgreSQL errors can
include hostnames, usernames, and filesystem paths.
"""

from django.db import connection
from django.db.utils import Error as DatabaseError
from django.http import HttpRequest, JsonResponse


def health(request: HttpRequest) -> JsonResponse:
    """Return 200 when PostgreSQL accepts a connection, otherwise 503."""
    if request.method != "GET":
        return JsonResponse({"detail": "Method not allowed."}, status=405)

    database = "ok"
    try:
        connection.ensure_connection()
    except DatabaseError:
        database = "unavailable"

    healthy = database == "ok"
    return JsonResponse(
        {"status": "ok" if healthy else "degraded", "database": database},
        status=200 if healthy else 503,
    )
