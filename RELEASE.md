# From a river patch to the live game

1. **Branch.** Keep a change small. Explain the player benefit, test route, known limits and how to reverse it. Add a line under Unreleased in CHANGELOG.md. Separate simulation, artwork and service changes where possible.
2. **Review.** River checks runs on a disposable GitHub runner with read-only repository access. Review the diff, media provenance and screenshots. Require a human approval and passing checks. An author cannot supply their own approval.
3. **Merge.** The main run records the exact revision, previous revision, change list, summary and SHA-256 of a source archive. The archive is an input for inspection, never a live web root. PR artifacts are untrusted. Only use a successful protected main run. Rebuild from that exact reviewed revision in isolation. Compare the manifest against the previous *live* revision when multiple merges await release.
4. **Qualify privately.** SFE checks the approved file set and builds the browser bundle with its private adapters. Keep the community review server, submissions, test harness and local referee out of production. Never pass public code production credentials. Test old invites, new replays, a full crew trip, leaderboard reads, a mobile stop and restart and a two-seat race. A change to input codes requires a compatible referee before enabling the new client.
5. **Release by approval.** Record the named destination, commit, build, reviewer, change summary, previous build and rollback location in a private release receipt. Use the protected SFE release procedure with a separate canary and a verified ready instance before traffic switches. Keep the old version available. No public workflow has deployment authority.
6. **Verify.** Check the game, map, media, room creation, reconnect and boards. Revert the client and referee together on failure. Preserve player state and scores. Record the outcome. Only after success tag the deployed SHA and move approved notes from Unreleased into a dated release.

For local review run `sh check.sh` then `PREVIOUS=$(git rev-parse HEAD^) node tools/candidate.mjs`. Run `shasum -a 256 -c SHA256SUMS` inside candidate. The source archive contains no private service adapter.

### Brake compatibility

Run `PORT=8696 node server.mjs` locally, then `node tests/compact.cjs` with Chrome and Playwright available. Repeat with a real phone. Older race servers omit `driveVersion`. In those rooms steering remains available and the two speed buttons stay hidden. Version 3 supports full power, slow, brake and hard brake. Verify that a delayed input clears steering without releasing a stopped boat.

Keep active matches on their original referee until they finish. Confirm a single scoreboard writer, room routing and rollback before changing traffic. If those guarantees are missing, hold the release. Never restart a running match to introduce the new controls.

### Race recovery

Run `node tests/desktop-race.cjs` with the local game on port 8696 and Chrome available. Two separate browsers exercise an interrupted Join, missing Ready reply, keyboard controls, blocked clipboard, a disconnect during the race and a manual retry. Set `FULL_RACE=1` to compare results and start a rematch. Run `node tests/responsive.cjs` for mouse and simulated touch layouts, with reduced motion. Both checks accept an optional existing directory in `CAPTURE` for local screenshots.

Qualify the matching room service before shipping the client. Route private `recover` requests to the same room as `join`, with the same admission limits. Keep the per-attempt proof out of logs, analytics, storage and shared links. A lookup must never allocate a seat. Acknowledged seats reject stale attempts. Check a lost Join response, loss of both replies and a deliberate retry. Old clients without a proof can still join. An older service cannot recover an interrupted Join.

With the local game running on port 8696, run `node tests/friends.cjs` and `node tests/recovery.cjs`. A private race can hand off its seat to the same tab through session storage during navigation. It is consumed once, scoped to the room and limited by the server’s idle window (60 seconds while waiting, 15 seconds during a countdown or race). Explicit Leave clears it. Keep membership data out of links, analytics, reports and screenshots. Public matches use in-memory reconnect only.

### Alpha 7 local qualification

Run the following checks individually against the local game on port 8696. Use two independent Chrome processes and a fresh save per pilot.

- `node tests/public-race.cjs` matches a flexible and fixed course, delays 50 guest replies, resizes mid-race, checks both final standings and verifies one stamp after reloading.
- `node tests/pace.cjs` samples 30 seconds of animation frames during a private race. Use `ENDURANCE=1 node tests/pace.cjs` for 90 seconds at slow throttle on Monsoon Madness. Record browser version, graphics device, viewport, slow intervals and frame rate in each window. Repeat on the same hardware at the comparison revision. Reject runs interrupted by sleep or a return to the lobby.
- `node tests/responsive.cjs` checks dock, entry, private lobby and driving controls. Also inspect the public countdown, results and River circuit card.
- `node tests/circuit.cjs` checks older saves, licence thresholds, the narrow card in five languages and the optional weekly tab against a fixture.

Before any release, qualify the matching service with mixed clients. Missing `any` means selected course only. A wider search can only change an opted-in solo pilot’s course, and never admits private rooms. Verify the course lock, lobby timestamps and current in the intended referee. Preserve the existing physics and input format. Keep active races with their current room owner. The River circuit reward belongs to the browser save and carries no purchase or championship rights.
