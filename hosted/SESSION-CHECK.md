# Private session check · proposed operator procedure

**Local candidate only.** No live operator tool is included. Keep the hosted
deny-all policy unchanged. Use invented participants only. The steps below
are requirements for a separately approved test. Stop if a prerequisite is
missing, including an approved way to perform the atomic transaction.

## Before a grant

1. Independently establish the intended participant and their current open tab
   through an approved, private, non-recorded test channel. Have them start
   an anonymous session and choose **Show session UID** in that tab. Receive
   the exact identifier privately. Confirm the project, intended test slot
   and role separately. Never infer control from an invitation, account order,
   screenshot or pasted UID. Never request a token.
2. For this one UID only, use an approved, trusted operator surface to **create**
   a fresh pending ticket. Do not overwrite or revive an existing ticket.
   Require no conflicting binding or assignment. Use a standard secure random
   generator to obtain 16 independent random bytes and encode them as 32
   lowercase hexadecimal characters. Keep this one-time code private.
3. Give the code only to that intended participant through the approved channel.
   They enter it in the same open tab and choose **Confirm session**.
   The client never reads the ticket. Confirmation can neither create a grant
   nor choose an actor, role, partition or slot. Have them keep the page open.
4. Require an unambiguous success in that tab and **independently read back**
   the exact ticket from the trusted operator surface. Check its document ID,
   proof, state, original issue time, unchanged expiry and remaining validity
   using trusted time. Reconfirm the participant still controls the same open
   tab. Repeat separately for the reviewer. A confirmed ticket alone does
   not authenticate the human, attest a device or prove continued presence.
5. Only after all checks, a separately authorised **single operator transaction**
   must reread and verify every required ticket, including proof and unexpired
   validity, and check the intended assignment and absence of conflicts.
   Recheck on every retry. Apply only the approved binding, minimal access
   projection and intended slot assignment, deleting the corresponding ticket
   in the same atomic commit. Require trusted expiry enforcement through commit.
   If the tool cannot guarantee this, stop. Separate console edits, automatic
   provisioning, TTL cleanup or client writes cannot substitute. Read back
   consumption and the intended grants privately before asking participants
   to choose **Check access**. The participant stays in that original tab.

## Ticket contract

The sole path is `sessionTickets/{currentAnonymousUid}`. The UID is the
document identity and never an editable field. Let H mean SHA-256 of the
exact UTF-8 text with a lowercase hexadecimal result, without whitespace.
All values below are placeholders. No actual account or configuration is
specified.

| State | Exact fields |
| --- | --- |
| Operator-created pending | state = pending, issuedAt = trusted timestamp, expiresAt = trusted timestamp, challenge = H(H(private code)) |
| Participant-confirmed | state = confirmed, issuedAt and expiresAt unchanged, proof = H(private code) |

The issue time must be no later than server request time. Expiry is exclusive
and at most five minutes from issue. Choose a shorter window when practicable.
The client removes challenge and supplies a new proof in one blind update.
The Rules compare H(proof) with the prior challenge. Changing only the state
cannot inherit a matching answer. No plaintext code is written. The operator
checks the returned proof against the original challenge and issuance context.
Treat the proof as sensitive too. Clients cannot read, list, create or delete
tickets. No record or assignment rule references a ticket.

## Stop and clean up

- A mismatch, failure, expiry, lost response, cancellation, abandoned check,
  uncertain tab identity or missing acknowledgement means **no grant**. Discard
  the attempt even if a delayed write eventually reached the server. Never
  infer success from a pending UI or retry the same code. A denied request
  cannot itself remove the pending ticket. The operator must remove it.
- If the tab reloads, closes, signs out, changes device or is lost, stop.
  Remove the ticket, revoke any grant already written for that attempt,
  check denial, and start again with a fresh anonymous UID and new code.
  Reconcile an uncertain transaction result before proceeding. Do not reuse
  old bindings. Browser sign-out alone does not revoke an operator grant.
- Do not put identifiers, codes or proofs in URLs, browser storage, session
  replay, telemetry, logs, screenshots, records or shared reports. Keep them
  out of retained chat history. Clear private clipboard content and operator
  working values. Verify that the intended operator tool and channel can
  meet these requirements before use. Record only redacted outcomes, times,
  release and Rules versions. No cross-device recovery is provided.

## Evidence boundary

The emulator fixture uses invented sessions and a test-only transaction.
Its clock check is local. Firestore Rules enforce the participant deadline
with request.time. The emulator cannot establish trusted operator time at
live commit, real private-channel identity, live tool permissions, tab
continuity or network compatibility. Those gates remain open.
