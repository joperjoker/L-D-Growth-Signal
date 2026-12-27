# Independent checks for a future private test

**All items below remain unverified.** This local artifact grants no permission
to change a project, loosen Rules, publish a Site or invite anyone.

## Decision before any external pilot

The only implemented journey keeps one authorised learner document open while
an independently assigned reviewer acts. Anonymous sessions have no recovery
credential here. Closing the page, reloading, signing out or moving devices
ends that continuity. A new anonymous identity must be denied. A second device
receiving a denial is an isolation check, never evidence of recovery.

Choose whether that single-session limitation is acceptable. If durable
identity or recovery is required, stop advancement. Obtain separate approval
for identity assurance, operator procedures, privacy and recovery design.
Do not link accounts, move session tokens or infer continuity from a browser,
device or Site invitation. No such mechanism is included.

## Approval and mapping

- [ ] Name the independent verifier, operator, publisher and rollback owner.
      Record exact tested Git SHA, lockfile and Rules SHA-256, build digest,
      reviewed configuration source and any exceptions. Repeat review if changed.
- [ ] Confirm ownership of the intended private test environment. Verify project
      ID growth-signal-test, Firestore database ID (this client uses the default),
      region asia-southeast1, registered web app settings and permitted anonymous
      sign-in. Current expected policy is deny-all. Leave it intact unless a
      separate authorisation explicitly approves a reviewed change.
- [ ] Review the [one-time operator procedure](SESSION-CHECK.md). Verify
      actual private-channel correlation and that the approved operator
      surface supports create-only tickets, private readback, trustworthy
      expiry, atomic grant and consumption, revocation and cleanup. Stop
      if any capability is absent. Test that UID/code capture is excluded.
- [ ] Establish whether the intended invite-only runtime supports this static
      module build and validated configuration injection. If unsupported, stop.
      Do not switch to a public route, proxy around restrictions or enable Hosting.

## Actual URL only, after a separately authorised publish

Record the test URL, observed origin, Site version, test time, published Git
and artifact mapping, schema v1, released Rules version and tested Rules digest.
Record observations without tokens, account identifiers or record payloads.

- [ ] Confirm invited and uninvited access including direct navigation. An
      invitation alone grants no app access. Unprovisioned and revoked sessions
      receive no role or record. With deny-all, even authorised paths must fail.
- [ ] Check actual desktop and mobile browsers, restricted third-party storage,
      reload, back navigation, sign-out and browser isolation. Check module loading,
      secure context, CSP, allowed origin, DNS, CORS and Auth/Firestore connectivity.
      Anonymous sign-in requests no redirect. Record any platform redirects
      separately and stop if an unapproved flow is required.
- [ ] In the intended private runtime verify the explicit reveal, expiry,
      replay denial, cleanup and sign-out paths. Confirm that no grant
      follows a failed, cancelled, abandoned or uncertain attempt and no
      record becomes accessible on confirmation alone.
- [ ] Only with separately approved test Rules and assignments, exercise one
      draft, submit, independent confirmation and same-session refresh. Verify
      isolation by role, slot and partition, direct denied operations, revoked
      reads and writes, and the unchanged demo path. Check rejection of unrelated
      fresh UIDs on a second device. Leave recovery explicitly unresolved.
- [ ] Record outcome, failures and exceptions. On failure follow the approved
      containment plan and repeat the checks on any new version. A Site rollback
      does not undo stored records or change Firestore policy.
