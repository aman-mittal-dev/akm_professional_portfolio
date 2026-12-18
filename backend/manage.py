#!/usr/bin/env python
"""Django command-line entrypoint.

Defaults to development settings. Override DJANGO_SETTINGS_MODULE to run
checks or commands against testing or production settings.
"""

import os
import sys


def main() -> None:
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.development")
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Django is not installed. From backend/, create a virtual "
            "environment and install requirements/development.txt."
        ) from exc
    execute_from_command_line(sys.argv)


if __name__ == "__main__":
    main()
