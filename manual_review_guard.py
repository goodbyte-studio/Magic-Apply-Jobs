"""Permanent fail-closed guard for this review-only candidate.

No settings, environment flags, previous configuration or UI buttons can
re-enable automated browsing or submission in the supported entrypoints.
Do not merge until the owner confirms the proposed product direction.
"""
MESSAGE = (
    "This is a manual-review proposal. Automated browsing, form filling, "
    "consent and submission are disabled. Open manual/index.html locally."
)

def refuse_automation() -> None:
    raise SystemExit(MESSAGE)
