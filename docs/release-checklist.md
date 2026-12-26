# Growth Signal release checklist

## Definition of Done

Every app increment needs **three recorded proofs**. A builder saying the work is complete, a passing preview, a green check on a previous commit, or a successful publish is not enough. Name the publisher and independent verifier before starting, so the checklist does not depend on any one coordinator. The verifier must not have built the increment.

| When | Required proof | Who records it |
| --- | --- | --- |
| **Before approving the release** | **Exact-head tests green.** Record the full PR head SHA, required checks and their run links (or reproducible command output tied to that SHA). If the head changes, tests and sign-off are stale. | Builder links the evidence; verifier confirms it matches the reviewed SHA. |
| **Before publishing** | **Independent verifier's note.** A named person or agent who did not build the increment records what they independently checked, what passed, and what is still unverified. Link their note in the PR or release record. | Independent verifier. |
| **After the authorised publish** | **Actual live Site verified.** Record the intended ChatGPT Site URL, published Site version, mapped Git SHA, Firebase Rules version if applicable, check time and outcome. From the live URL, recheck the changed behaviour, the key unchanged path and relevant permissions using approved accounts and synthetic records. A preview or staging lookalike cannot substitute for the intended release target. | Independent verifier. |

For a synthetic increment, the target may be the separately published private test Site, marked as test in the record. A production release needs its own live verification on the actual production Site. If a squash or rebased merge changes the commit, map the published artifact to the tested code and recheck the release commit if its content differs or the mapping cannot be shown.

## Record and act

Keep one record per increment in the PR or linked release log:

- Increment, target environment, owner/publisher and independent verifier
- PR and full tested head SHA; test links and outcomes
- Independent verifier's note: name, date, checks, outcome and exceptions
- Published URL and Site version; Git release SHA; Rules/schema versions when relevant
- Live check: time, behaviour and permissions checked, outcome, evidence link and unresolved items
- Status: `draft` → `verified for release` → `published, awaiting live verification` → `done`

Missing, stale or failed proof blocks advancement. If publishing or verification is unavailable, keep the status pending and record the blocker; do not substitute a different site or waive a check. If a live check fails, pause wider access, follow the approved rollback or disable-writes plan, then reverify the corrected release. No checklist item authorises a merge, publish, account change or sharing by itself. Surface exceptions, not routine pass updates.

A docs-only or local handoff may be accepted as preparation, but it is not an app increment marked done. Do not publish solely to close a docs task. Repo setup should include this checklist and its evidence fields in release templates; record the live proof after publish, not as a prerequisite to start the publish.
