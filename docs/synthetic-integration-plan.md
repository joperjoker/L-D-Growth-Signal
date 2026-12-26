# Growth Signal: synthetic integration plan

Status: draft preparation. This change documents the baseline and the first synthetic slice. It does not change the app or authorize a release.

## Pinned baseline

| Source | Pinned reference | Result |
| --- | --- | --- |
| [Public Git main][main] | `ad66852480f153e629543e95db5f9a0c846a0495` | `node verify.cjs` passed on Node v22.24.0. |
| [Synthetic acceptance branch][regression] | `a440bd620185103994aa33c206f603b854918345` | `node verify.cjs` passed on Node v22.24.0, including exact citation, missing objective and revision history cases. |
| [Public ChatGPT Site][demo] | Published version and mapping to Git **unverified** | Public URL returned Growth Signal content. This is the existing demo, not the private test target. Do not infer matching code or publish to it. |

The Git refs have the same `dist` tree (`9411376b4ce4a86baaead21be02493e76f9fa340`). The regression branch changes the README, test entry point and one test file, not the demo artifact. The current demo is static: serve it with `python3 -m http.server 8080 --directory dist`. The harness covers the deterministic scoring and simulated browser-local workflow; it does not prove account authorization, a real browser reload, cross-device persistence or live Site/Firebase compatibility.

## Increment 1: one synthetic round trip

1. In an isolated local checkout based on the regression branch, define a small adapter contract and a deterministic local synthetic implementation. Keep the existing public `dist`, score engine and full `node verify.cjs` suite unchanged by the pilot. Build a separate pilot entry point without demo imports, role switches or a runtime LLM.
2. Provision invented test principals for a learner, assigned reviewer, unassigned reviewer and denied account in the emulator or approved Firebase test project. Provision explicitly; successful sign-in alone grants no membership. Use separate sessions to save and submit one structured fake record, confirm it as the assigned reviewer, and reopen it as the same learner on a second device or browser profile. Keep the pending state distinct from the human decision. Use no real learner data at any stage.
3. After environment and wording approval, validate that same flow from a separately approved invite-only test Site against the approved Firebase test project. Check origin and sign-in compatibility on the actual published Site. If unsupported, stop the hosted path; preserve the local synthetic path for review. Do not substitute the public demo or auto-open a Site to make the auth redirect work.

Out of scope: production users, organization and employer data, aggregate or org reporting, directory/domain enrolment, raw evidence, attachments, free text, HR features, unreviewed API changes, and the full revision/correction flow (increment 2). No merge, live publish, account changes or payments follow from this document.

## Data and access boundaries

- Audience: technical adults in a Digital Academy-style learning context, with no employer or organization linkage. The analogy describes the audience, not an affiliation or a source of participant data. Keep deployer/operator ownership separate from what the app knows about participants.
- Use opaque learner/reviewer IDs and minimal role/status records. Keep any provider UID binding separate from the stable app ID and inaccessible to ordinary participants. Do not store names, employer, organization, email addresses or tenant rosters in app data. Treat pseudonymous records as potentially personal if linkable; do not claim they are irreversibly anonymous.
- A future auth method must support explicit provisioning, revocation and sign-in as the same pseudonym on a second device without requiring real names or employer identity. Do not assume browser-local anonymous sessions meet the second-device check. Use invented accounts only for the synthetic slice; confirm the eventual provider data and recovery trade-offs before real use.
- Separate test and production by project/Site. For access tests, use isolated synthetic authorization partitions if needed; never interpret a partition as an organization or expose it as a reporting dimension. A learner can access only their own record, the assigned reviewer only their assignment, and a disabled/unprovisioned identity gets nothing. Keep operator access separate and enforce authorization on data operations, not only in the UI.
- Use structured category/date/rubric-version/state and typed ratings/decision fields. Keep payloads out of audit events and logs. Test deny-by-default rules, explicit field allowlists and actor checks before sharing the test Site. No client-side role changes, assignment changes, raw evidence or admin credentials.

## Acceptance tests

| Test surface | Required observation |
| --- | --- |
| Clean Git checkout | Baseline and all synthetic regression tests still pass; `dist` tree matches the public baseline; no secrets or identifiers in build output. |
| Local adapter and Firebase emulator | Both satisfy the same synthetic round-trip contract. Learner cannot confirm or self-assign; unassigned reviewer cannot read or decide; anonymous/unprovisioned identity and wrong authorization partition are denied. Invalid fields and invalid state transitions are rejected. |
| Session and persistence | Separate assigned reviewer sees the pending submission and confirms it; reopened as the learner on a second browser/device, the decision is present only on that learner's record. Sign-out clears app state; revoked membership is denied on the next operation. |
| Actual private test Site | Invited vs. uninvited Site entry and authorized vs. unprovisioned app access have separate outcomes. Test desktop and mobile, restricted third-party storage, sign-in redirect, CSP/network support for approved Firebase endpoints, and signed-out state. Record test versions, origin, time and outcomes, with no secrets or account identifiers in the record. |
| Scope regression | Public demo and its data remain unchanged. Pilot has no runtime LLM, raw files, export, org reporting or role switcher. No score is inferred from a pending status. |

## Release, recovery and open decisions

- Keep application code, lockfile, Rules/indexes, synthetic fixtures and build/run instructions in the approved private destination (or a local patch before approval); never publish credentials or private environment configuration. Verify clean rebuild, environment separation and repeatable local tests before any publish.
- Add lint, regression, Rules/emulator tests, synthetic browser smoke checks and secret scanning in the approved delivery repo. Record full exact candidate SHA and link the checks; no green-by-association with the review branch.
- Confirm private test Site, test Firebase project, authorized publisher and a separate independent verifier before build-chat/release steps. Agree allowed accounts and operator access; check actual plan usage before requesting one substantive Astra build pass. Get separate approval for the actual publish.
- Confirm the existing demo's Sites version from authorized Sites version history if accessible; leave it unmapped otherwise. Independently record the private Site version, mapped Git release SHA and Rules version after an approved publish. Rerun both the changed workflow and unchanged/denied access paths on the actual target.
- Rehearse a synthetic export/restore and verify counts, assignments and authorization in a clean test store before any real-user decision. Plan separate provider identity/rebinding, account revocation, disable-writes, retention/erasure and support. Rolling back the Site does not roll back data. None of these are claimed tested by the baseline.
- Keep release status pending until the three proofs in the [release checklist](release-checklist.md) are recorded. A local patch or a private preview is not a published increment.

[main]: https://github.com/joperjoker/L-D-Growth-Signal/commit/ad66852480f153e629543e95db5f9a0c846a0495
[regression]: https://github.com/joperjoker/L-D-Growth-Signal/tree/review/synthetic-acceptance
[demo]: https://growth-signal.medthilda-teo-qing-c.chatgpt.site
