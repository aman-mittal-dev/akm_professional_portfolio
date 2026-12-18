"""Messages sent from the public contact form. They are not a public resource."""

from django.db import models


class ContactSubmission(models.Model):
    """A private message. Only an authenticated operator can read it back."""

    name = models.CharField(max_length=120)
    email = models.EmailField()
    subject = models.CharField(max_length=200)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["is_read", "created_at"]),
        ]

    def __str__(self) -> str:
        return f"{self.subject} from {self.name}"
