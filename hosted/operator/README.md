# One private pair · emulator review only

Base `bbc990742f14a8ad6a38cab343d7a565425096ff`. No change to the participant
app, its Rules file, original tests or dependencies. This directory is the
entire delta. The only enabled surface runs in a private Chromium context
inside the synthetic driver. Opening the panel by itself leaves it disabled.
There is no operator URL to visit, credential source, hosted login or proposed
IAM policy. Do not publish these files.

## Procedure delta

Read [SESSION-CHECK](../SESSION-CHECK.md) and [PRIVATE-CHECKS](../PRIVATE-CHECKS.md).
The old procedure describes serial ticket issuance. Its test fixture used
Rules-disabled writes and a local clock, including an extra stranger binding.
That proves neither operator authorisation nor server expiry. Separate console
edits cannot perform the required atomic action. This exercise instead uses
one pair, one plan and one issue batch. Participant permissions are unchanged.

1. Require independent approval for the specific operator, partition, slot,
   distinct pseudonymous actors and roles. Privately establish each intended
   person and the original still-open anonymous tab. Check the exact revealed
   UID separately for each role. Have a trusted authority bind the plan to
   this exercise before using the panel. The emulator supplies this fixture.
   No participant or panel can provision or widen the authority.
2. Check the two masked UIDs, partition and slot against the plan. Attest
   correlation, then issue once. Give each intended person only their own
   code, privately. Use no screenshots, recording, logs, clipboard history
   or analytics. A code proves control of that UID at confirmation only.
   An invitation, typed UID, timestamp or participant screen is insufficient.
3. After both tabs confirm, hide the codes and check both actual tickets.
   Independently reconfirm the two people, roles and open tabs before the
   single grant action. Presence is an operator attestation. Neither Rules
   nor browser automation authenticates a human or detects all lost tabs.
4. Require the exact server readback before either person chooses **Check
   access** in their original tab. Both tickets must be absent and the
   five fresh documents must match. No second login or recovery.
5. **Stop and discard** for ambiguity, expiry, missing acknowledgement,
   cancellation, sign-out, abandonment, lost page or wrong inputs. The panel
   clears private fields, stops the attempt and verifies cleanup. Page-exit
   cleanup is best effort. A lost response or concurrent commit may mean a
   grant already exists. Never infer rollback. If cleanup is uncertain,
   stop, require independent reconciliation and authorised revocation,
   verify denial, remove leftover tickets and retire the permit. Do not
   resume, reuse UIDs, reset a seal or retry a code. Start fresh only with
   new sessions and new approval. The panel has no grant-editing power.

## What enforces the boundary

- The test library supplies an invented non-participant Rules context with a
  fixed scope and separately seeds one matching active permit. Scope fields
  l/r are exact learner/reviewer UIDs, a/b the two distinct opaque actors,
  z/s the partition and slot. This is a mock identity, never a proposed live
  provider. Operator reads are individual requests in that scope. No permit
  editing, listing, search or learner-record read is allowed. A permit must
  never be reassigned. Use a fresh isolated exercise with no historic reuse.
- Only the fixture driver can reset data, install or revoke authority, inject
  conflicting state and perform independent inspections. Issuance, discard,
  grant, retries and normal readback use the Rules-bound Firebase Web SDK.
  The Playwright binding passes bounded actions in memory only. Participant
  contexts have no binding. Anonymous participants use the real Auth emulator
  for the browser journey. Negative SDK cases also use mock identities.
- One create-only issue document pins the scope, both different challenges,
  server issue time and expiry. Both fresh pending tickets must accompany it.
  The panel generates two independent random 16-byte codes and proposes a
  four-minute expiry. Rules cap it at five minutes from server issue time.
  The issue document survives deletion to block reissue. It is separate
  from the five grants. Only the original anonymous confirmation transition
  can replace a pending challenge with its matching proof.
- Each grant create requires the next document absent before and present
  afterwards. The cycle runs from slot to learner binding, learner access,
  reviewer binding, reviewer access and back to slot. Distinct UIDs are
  required even before following these edges. Every nonempty subset therefore
  needs all five exact creates. No updates are allowed. The slot gate checks
  the active permit, issue scope, no orphan record, both exact confirmed
  proofs and times, and both deletions. Deletion alone can only discard.
  A direct batch must satisfy the same gate. No client can set a confirmed
  ticket directly or recreate the issue. Grant history is protected by the
  immutable issue and create-only grants within this isolated plan. No global
  history search or guarantee against privileged out-of-band resets exists.
- The transaction rereads the issue, tickets and five destinations, and checks
  again on retry. The panel consumes its presence acknowledgement once so an
  automatic retry without new attestation stops. A separate server transaction
  verifies the result. Never treat a timeout, exception or failed readback as
  success. The test observer checks the resulting documents separately.

## Time and Rules budget

Firebase defines [request.time](https://firebase.google.com/docs/reference/rules/rules.firestore.Request#time)
as service receipt time, equal to a server timestamp transform on a write.
The slot requires that time to be strictly before both pinned deadlines on
the atomic write itself. Local time is only an early rejection and expiry
proposal. The delayed test reads confirmed tickets before expiry and holds
the write until after expiry, bypassing local preflight. It requires a Rules
denial and identical state. It cannot prove a later physical commit deadline.
If that stronger guarantee is required, stop for a separate decision.

[Atomic validation](https://firebase.google.com/docs/firestore/manage-data/transactions#data_validation_for_atomic_operations)
checks the proposed post-write state before commit. [existsAfter](https://firebase.google.com/docs/reference/rules/rules.firestore#existsafter)
is the non-null check on getAfter. The document writes commit together or
none apply. The limits are 10 dependent document accesses per operation and
20 across the atomic request. Upper bounds without taking cache credit follow.

| Request | Rules lookups |
| --- | --- |
| Issue | Issue create 10 (permit, five conflicts, two before/after pairs), plus 2 for each ticket. Total 14 |
| Grant | Slot 9 (permit, issue, orphan, four ticket checks, two successor checks), four other creates at 2 each, two deletes at 1 each. Total 19 |
| Discard | At most two deletes at 1 each |
| Individual reads | One permit lookup each. The Web SDK sends its eight document reads separately from the atomic write |

Allow one more permit lookup for a read-only issue verification in the grant
commit, still at most 20. Verify-only readback of eight paths stays within
eight lookups. These are source counts and emulator acceptance, not measurements
on a hosted project.

## Reproduction

From a complete bundle with Node 24, npm 11, Java 21 and the pinned toolchain
described in the [parent README](../README.md), use fresh emulators serially.
The operator command loads the supplement in memory only. Use no credentials.

```sh
git clone -b local/hosted-adapter growth-signal-operator-surface.bundle review
cd review
git fetch origin refs/notes/builder:refs/notes/builder
git notes --ref=builder show HEAD
git diff --exit-code HEAD^ HEAD -- . ':(exclude)hosted/operator'
export CI=true FIREBASE_CLI_DISABLE_TELEMETRY=1
node verify.cjs
cd pilot
npm ci --ignore-scripts --no-audit --no-fund
npm test && npm run smoke && npm run test:firebase && npm run smoke:firebase
cd ../hosted
npm ci --ignore-scripts --no-audit --no-fund
npm run build && npm test && npm run test:emulators
../pilot/node_modules/.bin/firebase emulators:exec --only auth,firestore --project demo-gs-browser 'node operator/run.mjs'
sha256sum build/* | sha256sum
sha256sum firestore.rules operator/operator.rules
node operator/compose.mjs
```

## Still blocked for live use

Have an independent verifier inspect the exact head and Rules. Require separate
approval of identity, operator tool and narrow authority, plan integrity,
private correlation, retention and cleanup, revocation and trusted expiry
semantics. Check real configuration, invite/no invite and app approval,
origin, CSP, network, redirects, restricted storage, desktop and phone,
unrelated fresh sessions, single-tab continuity and Git/Rules/build-to-Site
mapping at the actual private URL only after separate authorisation. No
evidence here establishes any of these gates. Keep hosted deny-all in place.
