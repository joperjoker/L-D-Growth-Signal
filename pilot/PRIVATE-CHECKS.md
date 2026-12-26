# Private synthetic Site · independent verification sheet

**Pending. No hosted checks performed.** This sheet grants no permission.
The intended target is a separately approved invite-only test Site.
Never use the public demo as a fallback.

## Approval and configuration before any hosted work

Record the private owner, operator, publisher, independent verifier, permitted
test principals, rollback owner and separate authorisations for setup and
publish. Confirm the approved project is isolated from production. Use this
blank record in the private release log. Keep identities of participants,
credentials, tokens and payloads out of it.

| Mapping | Value to record |
| --- | --- |
| Approved private Site URL, published version and actual origin | <private-test-url> / <site-version> / <observed-origin> |
| Tested full Git SHA and build mapping | <commit> / <artifact-id> |
| Approved Firebase test project and provider | <test-project-id> / <approved-provider> |
| Browser configuration | <public-web-config-reference> / <auth-domain> / <approved-return-origin> |
| Rules and schema | <tested-rules-sha256> / <released-rules-id> / <schema-version> |
| Review record | <verifier> / <time-and-zone> / <evidence-link> / <exceptions> |
| Recovery | <owner> / <disable-writes-plan> / <restore-point> |

1. Have the independent verifier inspect the exact candidate and run the
   regression, contract, Rules and browser checks. Retain the separate note.
2. Check that a private Site supports the proposed approved sign-in method,
   exact return origin, storage policy and required network destinations.
   This local Node bridge, fixture operator and emulator logins are excluded
   from hosted use. A separately reviewed hosted adapter and real provider
   integration are required. Keep public client configuration separate from
   operator secrets. Never ship admin credentials or point a Site at loopback.
3. Under separate approval, have the operator provision invented principals
   in the private test environment, bind provider UIDs privately, set the
   role/active status and assign the test slot. Review the Rules and indexes
   against the approved schema. A new implementation or Rules change requires
   fresh exact-version checks before approval. Preserve deny-by-default access.
4. Only after explicit publish approval, record the actual published version
   and Rules release mapping. The independent verifier then checks the actual
   private URL. Record observed results for each item below.

## Live observations required

- [ ] Invited visitor reaches the intended private Site. Uninvited visitor
      cannot enter, including by direct link.
- [ ] Invited but unprovisioned or disabled identity cannot read or write.
      Provisioned identity reaches only the assigned role.
- [ ] Test desktop and mobile, normal and restricted third-party storage.
      Confirm sign-in, redirect return, reload and failure handling.
- [ ] Record the actual origin and applicable CSP. Check approved Firebase
      network requests and blocked paths without loosening Site restrictions.
- [ ] Learner saves and submits. Reviewer cannot read a draft. Pending
      shows no decision. Learner cannot confirm or change assignment.
- [ ] Only the assigned reviewer can confirm once. Check unassigned,
      other learner, wrong partition and direct denied operations.
- [ ] Same learner on a separate device with no prior storage retrieves the
      same confirmed record. Another learner cannot retrieve it.
- [ ] Sign out, go back and reload. No cached record appears. Revoke a grant
      during an active session and verify denial on the next read and write.
- [ ] Recheck the unchanged path and public artifact separation. Record
      failures and evidence with no account identifiers.

If unsupported, stop the hosted path. Keep the local exercise runnable and
report the blocker. Never widen access or substitute a preview. On a live
failure use the approved disable-writes or rollback process and retest.
A Site rollback alone does not restore stored data. Leave the increment
pending until the independent evidence is recorded.
