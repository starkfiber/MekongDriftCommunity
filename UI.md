# MekongDrift · River Rally

The boat, the light on the water and the shape of the selected river tell the player where they are. Place decisions at the edges of the frame. Give the next action the most contrast. Keep touch steering and the view ahead clear.

## The player journey

| Step | What the player should see | Interaction contract |
| --- | --- | --- |
| Arrive | Cần Thơ, the live boat, four ways to play | Solo stays the default. Online opens a room and Explore opens the map. |
| Pick a race | A numbered still, stars, river line, course name and length | Gold edges identify the selection. Checks mark finishes in the circuit. Reuse the centreline in the lobby. Endless shows a sample kilometre. |
| Choose a goal | The next star and a separate driving hint | The local duel uses its own turn-taking instruction. The existing game computes all goals. |
| Prepare | Drift school, Garage, Start race | Keep reading and keyboard order the same. Launch at the right edge, with a single primary button. |
| Find a crew | Course, status, invite details, Ready | Keep the server’s state visible. Keep Ready and the host’s Start action distinct in private rooms. Preserve the course preference. |
| Drive | A clear central channel and edge controls | Preserve brake, throttle and steering zones. Camera, more and pause share one size. |
| Pause | A short guide and a visible way back | Keep the clock warning for an online race, navigation for a trip, and appropriate controls for lessons and solo. |
| Return | Stamps, next course and best score | The log reads the existing save. Returning from a room restores focus to Online. |

## Building another surface

Use [system.css](engine/system.css) as the shared foundation. Scope later styles to the relevant scene. The system consumes the existing gold, safe margins, system typefaces, inline symbols and five course images. No extra font, texture or per-frame effects are required.

- Use a native button for an action, a link for navigation and a labelled dialog for a modal. Use the shared `.panel` class on menu containers. Leave `hidden` intact for inactive modes. Keep action IDs stable for the game and tests.
- Use `.gold` for a primary action. Use `aria-pressed` for a persistent choice and `aria-expanded` for a disclosure. Keep room eligibility and disabled states tied to the existing game or referee state. Reserve mint for live feedback and keyboard focus.
- Use `--deep` for the darkest field, `--panel` for menu surfaces, `--plate` for secondary buttons, `--paper` for names and `--muted` for details. Use `--line` for separators. Keep critical instructions off bright sky and water.
- Start with a 4 px unit, 12 px gap, 10 px control radius and 44 px minimum button target. Increase text height before squeezing Thai, Lao or Khmer. Leave room for a focus outline. Check the actual hit point at each edge.
- Use the system font, tabular digits for changing values, short location labels, clear mixed-case actions and an icon with a text alternative. Keep the racing wordmark as artwork.
- Keep transform and colour feedback brief. Respect reduced motion. Avoid real-time backdrop filters over the water. Never introduce a duplicate animation loop for the interface.
- Use one scrolling list between a stable heading and a stable action when options exceed the height. Restore focus on exit. Avoid moving an active action while the player chooses an option.

Desktop shows five courses together from 1000 × 561 CSS pixels. More compact layouts show one selection with previous, next, swipe and focused arrow keys. Short landscape hides secondary copy to protect the view.

## Launch and practice

Use the [wordmark](engine/wordmark.svg) on the dock and the [square mark](engine/mark.svg) for small surfaces. Keep their natural proportions. Both are self-contained paths. The PNG exports are 1455 × 627 and 512 × 512 with a separate 32 × 32 tab icon. Keep the hero clear of the boat, the header and course controls. The game loads vector art for the dock without a custom font or a remote request.

Start race is always available on the dock. Press Enter from the page, or Tab to the skip link and follow it to the primary action. Online opens the lobby and Explore opens the map. Solo and Local duel select a race format.

Drift school runs the stock Village Sprint simulator. It advances only while the requested manoeuvre is in progress, with a guided approach to the right bank. Steer left, release to straighten, brake to a stop and go again. Hold right and Brake together, release both to glide through the flags and earn a clean exit. Then let the boat approach the bank. When it hits, steer left then release to settle. A premature straight stop needs Go. Race now skips the rest and restores the selected course and boat. The exercise never calls the race reward or finish path.

The optional practice marker and motion preference use separate browser entries named mekong.ui.practice and mekong.ui.motion. The operating system supplies the initial motion choice. The explicit preference persists across reloads. Engine audio starts off on each load and is independent of river music. F opens settings. Tab stays with the controls while the panel is open and Escape returns to the toolbar.

## Online rooms

The course strip previews a temporary choice. A private invite always follows its room. A public search stays on the selected course unless the player enables Any course. Cancellation returns to the same picker. The referee determines the actual course and when the countdown begins. Leaving returns to the saved solo course.

Gold marks the primary private action. Mint marks public matchmaking and confirmed votes. The roster counts occupied seats separately from Ready votes. Only a private host with at least two pilots and all votes gets Start race. Guests see who still needs to vote. A recovering pilot sees a connection message and cannot send Ready, Start or Rematch until a fresh reply arrives. Milliseconds are the smoothed request round trip, including server time. Small screens keep the quality label and bars.

On short screens the course stretches across both columns. Invitations and actions sit opposite the roster. Open settings before entering on small layouts or press F. The in-room toolbar is hidden when the panel would overlap it.

## Race view

- Keep the channel clear after the countdown. The upper strip shows the next gate and distance, elapsed time, score and multiplier. Endless shows level progress and distance travelled. The lower gauge keeps speed, drift and hull together between the existing thumb controls.
- Place a single call in each slot. A connection notice temporarily replaces a camera label or turn cue. A stop on the brake shows how to get moving again. Gate and impact feedback briefly replaces a solo objective. In a room the standings stay visible. Use the event text as well as the colour.
- Keep local Resume in focus. Controls opens the keyboard or touch guide. Tab enters the scrolling guide on shorter screens. Press Escape or P to resume. The online leave menu always shows the running clock warning. Never present frozen scores as live results.
- Keep HUD updates on the existing schedule. [Race presentation](engine/race-ui.js) owns caption and pause presentation. It does not simulate a turn, move a gate or award points. Tour, school and replay keep their own displays.

## Courses and finishes

Use the arrow beside the solo objective or open Trophies. Goals, Circuit and Online scroll the same record. Keep the course name and race buttons within reach. Stars map to individual tasks in order. A player can complete the second task before the first. Each circuit check means the pilot finished that course. Endless sits below the four stops and has separate goals.

The finish panel reads the completed race and its reward receipt. The total already includes any circuit and season bonuses. The rank meter measures XP within the current rank. Stars count towards licence tiers. A replay or a vote must never pay a second time. The next-course button keeps its existing eligibility and sequential destination.

Rematch counts use pilots still seated, even when the result table lists someone who left. The server starts a fresh round. Invite rooms require fresh Ready choices and the host starts the race. Public rooms count down automatically when enough pilots remain.

## Keyboard and motion

- On a focused steering arrow, hold Space or Enter to turn. A, D and the arrow keys still steer during play. Space activates a focused button. Use S or Down to brake independently of toolbar focus.
- F opens Settings. Tab and Shift+Tab cycle within it. F or Escape returns to the toolbar or an available pause action. Opening Settings clears held input. The race clock keeps its existing behaviour.
- Escape closes More before it opens Pause. Changes in River Passport keep focus at the country, journey or pier being edited.
- Keep focus inside clipped scroll views. Check the actual fill and foreground together. An inherited toolbar style previously made the active More dots almost invisible.
- Reduced motion removes decorative menu animation, cinematic swing and cockpit heave. The camera continues to track the player, river grade and turns. The in-game setting takes precedence over the system preference.

## Local checks

Start this preview with `PORT=8718 node server.mjs`. Run `PORT=8718 node tests/polish.cjs` with the existing Chrome and Playwright setup. It checks all five languages in short landscape, keyboard isolation, two sample backgrounds, return focus and map paging. Run `PORT=8718 node tests/race-hud.cjs` for in-race touch and keyboard checks. Keep the full multiplayer frame sample separate from other browser work.

For the course journey, run `PORT=8716 node server.mjs` in this worktree. In a second terminal set `export PORT=8716`. Run `node tests/circuit.cjs` and `node tests/journey-ui.cjs` for saved progress, repeat finishes, the circuit reward and Endless. With an empty local queue, run `node tests/public-race.cjs` and `FULL_RACE=1 node tests/desktop-race.cjs` separately to verify results, votes and the next launch. Each uses disposable browser profiles.

Use a clean loopback origin with `PORT=8714 node server.mjs` for this pass. Run `PORT=8714 node tests/race-hud.cjs` with the existing Chrome and Playwright setup. This covers five languages, touch and keyboard, pause focus and scrolling, stop, restart, drift and a return to the dock. Set CAPTURE to an existing folder for review frames. Compare frame intervals using tests/pace.cjs in isolation on its configured local port. Use FULL_RACE=1 for the full finish and rematch in tests/desktop-race.cjs.

For this lobby review use an isolated server with `PORT=8712 node server.mjs`. Run `PORT=8712 node tests/lobby.cjs` followed by `PORT=8712 node tests/full-room.cjs`. Both use temporary browser profiles. Keep the public queue empty at the start of the first test. The second checks four seats, a fifth visitor, host transfer and replacement. Set CAPTURE to a local review folder to save screenshots.

Start the loopback game with `PORT=8710 node server.mjs`. Run `PORT=8710 node tests/ui-system.cjs` in another terminal with the existing Chrome and Playwright environment. It uses isolated browser storage. Test all five languages, course changes, garage, map, pause and focus. Run `sh check.sh` for deterministic game checks. For the original browser suites see [release checks](RELEASE.md) and use their configured loopback port.

Run `PORT=8710 node tests/first-run.cjs` for the six browser exercises. Run `node tests/school.mjs` for deterministic motion, wrong input, braking and recovery checks.

Before any future promotion review the game bundle paths, the room service and replays together. This pass touches the presentation code inside drift.js. It introduces no new save version, purchase logic, network message or simulation rule.

## Gameplay 07 · What to try

- Start Drift school with any race selected. The school uses its own clear stretch of Village Sprint. The flags sit six metres beyond the restart at 18 m/s. Turn and Brake together, release both, then watch for the bank drill. The lesson waits for an actual scored drift and clean exit. Practice pays nothing.
- In a race, try a short steering and brake input just before the flags. Release both to settle the boat. A full gauge needs speed above 11 m/s and the correct line through a gate. The clean exit window starts seven metres past the flags and closes at fifteen. The finish has no run-out. Straightening takes priority over the next turn. A hit moves the no-hit star to the next attempt.
- Job markers leave twelve metres on either side for collection. The nearest safe position also allows for hull length and traffic movement. Saved launches with less than 60 metres to the pier omit rescues. A first visit pays 20 separately from the job. A tick means already paid. At a failed job's results, Try again opens the map at the preceding pier in the same direction. Cast off confirms. Through travel still continues automatically. Turn back returns after a job and stays off during a Cup.
- Cup pilots need first place, at least 60% of flags rounded up and a finish within par. The flag count shows progress toward that target. Distant flags show distance. Inside 42 m, a diamond means stay on line and an arrow suggests a correction. At splits, choose the boost side to race the crews. The map reverses the split choices upriver. Wrecks cannot clear gates, for either crew or player. Cup pace changes stay local to the stage.
- Start the local preview on port 8720 with PORT=8720 node server.mjs. Run sh check.sh for simulation, rewards, replay and room checks. tests/gameplay.mjs covers practice variants, every directed pier departure, jobs and the twelve stock-boat Cup runs. Browser tests use separate profiles. Do not bring shared saves into the test profiles.

With Chrome and Playwright already available, run `PORT=8720 node tests/drift-exit.cjs` and `PORT=8720 node tests/pier-jobs.cjs` against this preview. Set CAPTURE to an existing evidence directory for optional screenshots. These checks use real-time key presses. Run them on an idle desktop.

## Handling 08 · Local review

Launch with `PORT=8722 node server.mjs`. Pick Swift with the stock engine and Chase on Village Sprint. Try D and Space together for about 0.2 seconds at 12 metres to the first gate. Release both. Check Drift +180, Clean exit +40 and the line into gate two. Space alone latches a stop. Hold for stronger braking and use W to restart. X selects half power. On Lantern Run, try slowing 30 metres before crossing traffic and returning to speed after the boats pass. On touch, hold a steering arrow with Brake, release both, then try Brake alone and tap Go.

Chase draws closer and lower as speed rises and keeps extra lens range for boost. Comfort widens the view more gently. Reduced motion keeps a steady distance, height and lens. The first turn cue replaces the launch tip after 0.8 seconds. Earlier challenge links keep the original 1.5 seconds.

Run `sh check.sh` for the handling comparison, old replay fixtures, solo and referee agreement, school and routes. Use `PORT=8722 node tests/pace.cjs` for a 30-second two-process Chrome sample. Add `ENDURANCE=1` to take alternating turns in the rain for 90 seconds. Use isolated browser profiles. The local server and client must use the same checkout. For a release, verify old tabs reconnect on matching rules and decide how to separate older leaderboard times before switching traffic.

## Regression 09 · Local checks

- From the dock, follow a river link in the same tab. Close the chart, reload and open the same link again. The dismissed chart should stay closed until the next link. Do the same with Race and Watch. After casting off, pause and refresh. The selected pier should be the saved position. Join codes and active races keep their existing recovery flow.
- In Garage, attempt to buy Race before Tuned, then tap Stock. The warning should clear. The three unboosted speeds should read 95, 104 and 113 km/h. Free roam uses the selected pace and travel direction. The chart gives a rough moving time to the destination without stops, collisions or boosts.
- From this folder, run `sh check.sh`. For browser tests, start an isolated server with `PORT=8696 node server.mjs` and use Chrome with Playwright already available. Run `node tests/garage-trip.cjs`, `node tests/drift-exit.cjs`, `node tests/mooring.cjs` and `node tests/local-duel.cjs` separately. Each gets a temporary profile. For private and public room tests use `FULL_RACE=1 node tests/desktop-race.cjs` and `node tests/public-race.cjs` against an empty server with no other queue users.
- The long crossing check uses a separate server. Start `node tests/voyage.mjs` on loopback port 8698, then run `node tests/voyage.cjs` in a second terminal. It injects a test pilot, advances the simulation in batches and disables writes in that response. It checks all six leg lengths and their order. It does not test manual steering, real-time performance or normal saving.
