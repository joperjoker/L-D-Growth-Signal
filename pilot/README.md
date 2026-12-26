# Growth Signal · Increment 1

**Draft for independent review. Local synthetic exercise only.** The pilot runs on
loopback and never loads the public app. Its structured level is a simulated
reviewer selection. It has no connection to a score, portfolio or export.

## Source and review

The pinned regression commit is `a440bd620185103994aa33c206f603b854918345`.
The approved documentation from `55598e9d4179c7c8a73135b2f098a8f2a1fcd775`
was applied to it as local baseline `710c890a1ff0ca8ca04ee3de39b1b5d9d92d1dde`.
The patch SHA-256 is `ad8c858dce996eb073d95f589168c43c087647dbb2e32d56ca1829641b87247f`.
Read the [release checklist](../docs/release-checklist.md) and
[baseline plan](../docs/synthetic-integration-plan.md). Historical statements
about previous environments in those documents provide no release authorisation.
This checkout adds only the pilot on top of that baseline.

From the folder containing the bundle, run the following in a POSIX shell.
The separate Git note contains the builder's output. The verifier should run
the commands independently and record their own evidence.

```sh
git clone -b local/increment-1 growth-signal-increment-1.bundle gs-review
cd gs-review
git fetch origin refs/notes/builder:refs/notes/builder
git notes --ref=builder show HEAD
git status --short
git rev-parse HEAD HEAD^ HEAD^^ HEAD:dist
git diff --exit-code a440bd620185103994aa33c206f603b854918345 HEAD -- dist verify.cjs tests
node verify.cjs
cd pilot
node --test test/contract.test.mjs
```

## Walk the local case

Use Node 24. The memory store and local tests need no packages. Run
`node server.mjs` from this folder and open **http://127.0.0.1:4173/**.
Use a private test machine. Stop with Ctrl+C. Restarting resets the memory store.

1. Open the **learner** fixture from [fixtures.mjs](fixtures.mjs). Use its invented
   code and PIN. Save Draft verification for 19 Dec and submit it. Check
   **Pending review**, then sign out and close that browser profile.
2. In a separate profile use the **reviewer** fixture. Confirm the same task at
   level 4, then sign out. As a negative control, the **unassigned** fixture has
   no access to that task.
3. In a new profile with empty storage use **learner** again. Check the date,
   task and confirmed level. Sign out and check that no record remains visible.

There is one immutable draft per assigned slot. Submitting changes only its
state. Only the assigned reviewer can confirm a pending record once.
A learner cannot see another learner's data. The reviewer cannot read a
draft. A reviewer with no available submission sees the same generic denial as
other unavailable records. There is no editing, correction or reassignment UI.
Use only the supplied invented fixtures. They are intentionally inspectable,
unsuitable for real accounts and excluded from the three served assets.

## Reproduce browser and Firebase checks

Use Node 24, npm 11, Java 21 and a POSIX shell. The lockfile pins the CLI
(15.1.0), Playwright Core (1.57.0) and optional Linux Chromium package
(143.0.4). On other platforms set CHROMIUM_PATH to a compatible local
Chromium executable. No SDK, cloud authentication or Firebase project is needed.
The first install and Firestore emulator download need access to public
dependency distributors. Each Firebase command expects fresh, unused emulator
ports. Run them sequentially. No account login to the CLI is required.

```sh
# From pilot/
npm ci --ignore-scripts --no-audit --no-fund
export FIREBASE_CLI_DISABLE_TELEMETRY=1 CI=true
npm test
npm run smoke
npm run test:firebase
npm run smoke:firebase
# Optional interactive emulator exercise, Ctrl+C to stop
npm run start:firebase
```

The CLI starts Auth on 127.0.0.1:9099 and Firestore on 127.0.0.1:8080
for **demo-growth-signal** only. UI disabled. Keep auxiliary hub, logging
and websocket ports free (normally 4400, 4500 and 9150). The pilot runs
on 4173 or an ephemeral port for automation. Never expose any port.
The test loader refuses other configurations. It creates invented Auth
accounts and private bindings and slots in fresh emulators. The reserved
emulator owner mechanism is limited to this fixture loader and revocation
tests. The app uses ordinary Auth emulator ID tokens for every Firestore
operation. No hosted endpoint, deploy command or private key is configured.
Emulator debug logs are local and ignored. Discard them after testing.

## Trust boundary and evidence

- The common interface is signIn, read, write and signOut. The HTTP server
  serves only the three assets and routes record operations to the assigned
  slot. It keeps random session handles in memory for up to 30 minutes of
  validity. A reload requires fresh sign-in. Explicit sign-out clears the
  page and invalidates the handle. A network failure can prevent server
  invalidation. No persistent browser storage is used.
- Local access uses the in-process store. Firebase uses emulator REST via
  the loopback process. A provider UID maps privately to an actor, role,
  active flag and synthetic partition. A separate slot maps one learner
  to one reviewer. The same actor values deliberately recur across two
  partitions to exercise isolation. There is no list access. Binding and
  assignment writes are denied to participants.
- Schema v1 is limited to two sample task codes, two dates, rubric v1
  and draft → pending → reviewed. Only the final state adds confirmed
  decision and an integer level 1–5. A record's slot identifies its
  assignment. Revocation is enforced at the next data operation. The
  browser has no push listener for data already visible.
- The common contract deliberately requests other slots directly. The
  Firebase tests also bypass the app and make negative REST calls with
  missing or non-privileged tokens. The browser smoke uses separate
  Chromium contexts at 1280 and 390 CSS pixels, keyboard activation,
  empty initial storage, sign-out and denied access. This is a local
  test of desktop and narrow layouts. It cannot establish device,
  browser redirect or Site compatibility.
- Record the full Git head, schema v1 and SHA-256 of firestore.rules
  with each run. A new head needs fresh tests. See the
  [private Site checklist](PRIVATE-CHECKS.md) for the remaining approval
  and verification steps. Do not use this test server as a hosted service.
