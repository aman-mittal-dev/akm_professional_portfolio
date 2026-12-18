"""Tell the operator that a new message arrived. Saving the row does not depend on mail."""

import logging

from django.conf import settings
from django.core.mail import send_mail

logger = logging.getLogger(__name__)


def notify_operator(submission) -> None:
    """Send the message to the site contact address, or the default from-address."""
    recipient = settings.DEFAULT_FROM_EMAIL
    try:
        from apps.content.models import SiteSettings

        site = SiteSettings.objects.filter(pk=1).only("contact_email").first()
        if site is not None and site.contact_email:
            recipient = site.contact_email
    except Exception:
        logger.exception("Could not read the site contact address.")

    try:
        send_mail(
            subject=f"Portfolio contact: {submission.subject}",
            message=(
                f"From: {submission.name} <{submission.email}>\n\n"
                f"{submission.message}"
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[recipient],
            fail_silently=False,
        )
    except Exception:
        logger.exception("Contact notification email failed.")
