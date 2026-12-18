"""Account models.

The portfolio has one operator. Django's built-in user model is the right
fit: staff status gates the admin API, and `createsuperuser` creates the
account. There is no public registration model.

This decision is fixed before the first migration. A custom user later
would mean rebuilding the database.
"""
