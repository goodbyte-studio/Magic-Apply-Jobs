# Magic Apply: proposed manual application preparation

Status: local review candidate based on public commit 4073a4dcf40d1a8db9ef3671773a6f4c204b2f48. Main and beta release remain unchanged. No job application, account, form consent or external communication was attempted.

## Why this is proposed

The public beta enables a pause before submit by default, but runAiBot.py disables it in background mode and offers a Disable Pause action. External settings also derive pause from background mode. Existing company-site logic handles consent and browsers automatically. LinkedIn's official prohibited software policy disallows third-party automation; a visible pause alone does not resolve that issue. Preserving automatic submission while merely adding another prompt would also fail the user's explicit-control requirement.

## Candidate contract

- One user-entered job at a time, with actual factual evidence and draft answers. No scraping, accounts, AI provider, browser automation or profile import.
- Local static self-contained HTML generated from CSS and JavaScript; no local sibling-loading or network dependency. Content hashes permit only the embedded script and stylesheet; Content Security Policy disallows network connections and form actions. No localStorage or cookies.
- A packet is created locally; copy/download remains disabled until explicit confirmation of its current contents. Edits invalidate approval; the action rechecks the packet. User chooses whether to transfer text.
- Linking or submitting to the employer, login, permission prompts, terms acceptance and final submission remain manual.
- Legacy supported entrypoints (launchers, portable bot mode, direct runner, Chrome initializer, local API, external workflow runner) refuse the automatic path before browser interaction. Legacy source is retained only for review; not a security boundary against a developer intentionally removing the guards. The candidate does not change existing user data.
- The existing public release and its published site are not an approved distribution of the candidate.

## Verification

Run from the review checkout (no Python dependencies needed for these guard tests):

    python -m unittest discover -s tests -p 'test_manual_review_guard.py'
    node --test tests/manual-worksheet.test.cjs
    python manual/build.py --check

Tests exercise entrypoint guard ordering, direct bot refusal, mocked API and external runner with no driver calls, manual packet review, edit invalidation and absence of outgoing form/network actions. No live automation or old automation tests are executed. The existing native package/build workflow is deliberately not offered for this candidate and requires separate redesign and platform QA if the owner accepts it.

## Decision

If accepted, remove dormant automation implementation and dependencies in a separate cleanup, replace legacy public descriptions with the manual worksheet's accurate scope, and verify supported launchers on the target platforms. If rejected, retain the existing main without merging this proposal. Re-enabling automatic LinkedIn actions is not part of this supported product direction.
