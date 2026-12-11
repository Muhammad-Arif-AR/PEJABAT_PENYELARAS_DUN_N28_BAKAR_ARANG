class UserFacingError(Exception):
    """A failure the user can act on. Its message is shown in the app (Malay) and the job is
    not retried, because retrying will not change the outcome."""
