# Growth Signal · browser adapter candidate

**Local draft for independent review.** This session check starts at
`local/hosted-adapter` commit `07d0c31f61ccb85f38f575980d73b053d7c68794`.
Only this directory changes. The separate loopback pilot retains its
original test identities. Its second-login behaviour does not apply here.

## Session confirmation delta

Read the [operator procedure](SESSION-CHECK.md) before considering any grant.
The optional private check reveals the current anonymous UID on explicit
request. A write-only ticket update proves possession of a one-time code
in that authenticated session. The operator must still verify the human,
the open tab and the ticket independently. The check grants no rights.
No production operator tool, token export or new dependency is included.
The two test journeys run at 1280 and 390 CSS pixels. The test-only
operator fixture checks readback and transaction cleanup. It cannot prove
the actual hosted operator workflow.

## Boundary

The static build uses the modular Firebase Web SDK, Anonymous Auth with
in-memory persistence, and Firestore Lite. It needs no local API routes,
server session, hosted credentials, provider redirects or Firebase Hosting.
Only the browser test entry connects to loopback emulators. The default build
is deliberately disabled and cannot start an anonymous session without
configuration. It does not include fixture or operator code.

The permitted workflow is one open learner session, a separate assigned
reviewer session and a refresh within the original learner page. The
browser does not persist records, tokens or grants. Sign-out and page exit
clear the view and discard the in-memory session. The client ignores
late results from a closed session. Sign-out cannot recall a write the
server already accepted or serve as operator revocation. A revoked grant
fails the next protected operation. There is no push notification to clear
an idle screen. Network failures and denied reads both clear prior content.

**Recovery decision pending.** The next anonymous sign-in, including on
another device, obtains a different identity and must have no access.
Either accept a single open session for the exercise or pause for separate
approval of a recovery design. See [private verification](PRIVATE-CHECKS.md).
There is no token handoff, provider linking, client assignment or automatic
provisioning. These restrictions apply equally to an invited Site visitor.

## Reproduce from the complete Git bundle

Use a POSIX shell, Node 24.12+ (tested on 24.24.0), npm 11, Java 21 and a
Chromium-compatible environment. The Linux smoke uses packaged Chromium.
Set CHROMIUM_PATH for a compatible browser elsewhere. First install and
first Firestore emulator download require public package access. Test data
traffic is loopback-only. Use fresh emulators and run commands serially.

```sh
git clone -b local/hosted-adapter growth-signal-session-correlation.bundle review
cd review
git fetch origin refs/notes/builder:refs/notes/builder
git notes --ref=builder show HEAD
git rev-parse HEAD HEAD^ HEAD:dist HEAD:pilot
git diff --exit-code HEAD^ HEAD -- . ':(exclude)hosted'
export CI=true FIREBASE_CLI_DISABLE_TELEMETRY=1
node verify.cjs
cd pilot
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run smoke
npm run test:firebase
npm run smoke:firebase
cd ../hosted
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm test
npm run test:emulators
sha256sum firestore.rules package-lock.json build/*
```

The note is builder evidence only. Compare independent output against the exact
head. Never use the emulator Rules file as authorisation to change live Rules.
The CLI uses loopback Auth 9099 and Firestore 8080 with demo project
`demo-gs-browser`. Keep hub ports 4400, 4500 and 9150 free. The test server
serves static files only on an ephemeral loopback port. The test loader
refuses other emulator settings. Browser automation rejects non-loopback requests.

## Test architecture

The unconfigured static build is checked separately for zero SDK requests.
The browser test bundle reuses the same view and adapter, wiring SDK emulators
before authentication. An isolated Node test fixture uses the Firebase Rules
testing library's emulator-only setup context to seed synthetic assignments
and model revocation. No operator identity, browser-side privilege or real
credential is used. All access assertions run under normal Rules enforcement.
The harness includes direct denied SDK calls alongside the UI round trip.
A permission-denied log is expected for negative checks.
The build does not include the test entry, test SDK hook implementation,
emulator project, debug globals or a role switcher.

## Data contract · candidate schema v1

| Path | Visibility and purpose |
| --- | --- |
| sessionTickets/{uid} | Short-lived control check only. No participant read, list, creation or deletion. |
| bindings/{uid} | Private operator binding. Opaque actor, active flag, role, partition and slot. |
| access/{uid} | Own role and route projection only. Readable only with an active matching binding and slot. |
| zones/{partition}/slots/{slot} | Private operator assignment of distinct opaque learner and reviewer IDs. |
| zones/{partition}/records/{slot} | A single structured record for the assignment. No user identity fields. |

Use unique opaque IDs per participant, separate from provider UIDs. Partition
IDs are synthetic isolation boundaries only. Treat them as potentially linkable.
No query/list, delete, grant editing or reassignment is allowed for participants.
The adapter checks its own route before record access. Rules independently
check the anonymous provider, mapping and assignment on every operation.
A newly assigned slot cannot receive a decision from a stale screen.

The learner creates a draft for one of two invented categories and dates using
rubric v1. Submission changes only its state to pending. Only the assigned
reviewer can read the pending work and confirm once with an integer level
from 1 to 5. The learner sees the decision on refresh. No scoring, export or
updating public records occurs. Unavailable access never exposes a prior role
or record. A reviewer without an available submission sees a generic denial.

## Configuration and dependencies

`npm run build` creates four static files in ignored build/. It always
copies the null sample in config.example.js to build/web-config.js. This is
the explicit injection point, separate from the code. No runtime parameter
can switch projects. For a later separately approved integration, verify the
registered web app and copy exactly projectId, appId, apiKey and authDomain
from its authorised configuration into that module. The shape validator
cannot attest origin or ownership. Verify the database identifier and location
separately. No Firebase addresses, app keys or regional endpoints are guessed.
Record a new build and configuration mapping and rerun checks before use.
No ChatGPT Site route is assumed. Existing project deny-all must remain
in place for this review. A configured browser alone cannot grant access.

- Runtime dependency: firebase 13.5.1. Imports limited to app, auth and
  firestore/lite. No persistent Firestore client or offline write queue.
- Development only: esbuild 0.28.2, @firebase/rules-unit-testing 6.0.0,
  playwright-core 1.57.0 and @sparticuz/chromium 143.0.4. The emulator
  command reuses the previous pilot's locked Firebase CLI 15.1.0.
- The pre-existing pilot dependency audit reported 6 high and 14 moderate
  findings during preparation. High-labelled entries included firebase-tools,
  basic-ftp, get-uri, pac-proxy-agent, proxy-agent and zod. These remain
  unresolved. Run npm audit in each directory and npm audit --omit=dev in
  hosted to distinguish findings. Results depend on the advisory snapshot.
  No automatic fixes or edits to the old dependency tree are included.

SDK references:
[Auth persistence](https://firebase.google.com/docs/auth/web/auth-state-persistence),
[Firestore Lite](https://firebase.google.com/docs/firestore/solutions/firestore-lite)
and [Rules testing](https://firebase.google.com/docs/rules/unit-tests).
