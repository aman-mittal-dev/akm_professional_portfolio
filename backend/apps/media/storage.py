"""Local media storage.

`FileField` talks to Django's storage API, not to a folder. To move uploads
to S3 later, install django-storages and point STORAGES['default'] at its
S3 backend. Models and serializers stay the same. This project does not
ship that dependency.
"""

from django.core.files.storage import FileSystemStorage


class LocalMediaStorage(FileSystemStorage):
    """Development and single-server storage under MEDIA_ROOT."""
