"""Contact form input, and the staff view of a stored message."""

from rest_framework import serializers

from apps.contact.models import ContactSubmission


class ContactCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactSubmission
        fields = ["name", "email", "subject", "message"]

    def validate_message(self, value):
        cleaned = value.strip()
        if len(cleaned) < 10:
            raise serializers.ValidationError(
                "Write at least a short message so it can be answered."
            )
        return cleaned

    def validate_name(self, value):
        return value.strip()

    def validate_subject(self, value):
        return value.strip()


class ContactAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactSubmission
        fields = [
            "id",
            "name",
            "email",
            "subject",
            "message",
            "created_at",
            "is_read",
        ]
        read_only_fields = [
            "id",
            "name",
            "email",
            "subject",
            "message",
            "created_at",
        ]
