# MekongDrift changes

## Unreleased

- The new opening follows boats 07 and 08. Choose Vietnam, Cambodia, Laos or Thailand to hear its theme and set your Free roam starting region. Race invitations still open directly.

- The dock shows one objective. Pick Boat, Paint or Pilot in the garage, browse trophies by tab and choose a public race or private invitation in the lobby.

- Solo results lead with time, gates, drifts and earnings. Open Race details for the full breakdown, replay and challenge sharing.
- Added a worker-only availability check for public matchmaking. Private invitations remain tied to the original room.

### Race feel 10 · Local review

- Village Sprint eases into the first bend. Steering settles sooner on release, while a brake slide and countersteer keep their bite.
- Chase follows the boat’s path. Speed, throttle and sideways load now shape the lens, spray, wake and engine independently.
- The online score and standings use the same confirmed totals. Previous challenge links retain their original handling.
- Check the opening at a displayed 79 km/h with tests/precision.mjs. Local reviewers can add ?meter=1 to the game URL for frame intervals.

### Regression 09 · Local review

- Garage speeds follow the handling update. Tapping the equipped engine dismisses an obsolete upgrade warning.
- Free roam estimates use the current travel direction and speed, including a saved boat with an empty tank.
- Links to the map, training, race lobby and spectator view now open from an existing dock tab. Closing a linked map or leaving the lobby no longer reopens it on refresh. Active trips keep their resume link.
- Added coverage for turn-taking, rewards, garage purchases, link recovery, drift points and pier saves. Repaired the accelerated six-river test after the launch flow and map changed.

### Handling 08 · Local review

- Faster launches, stronger drive through turns and earlier countersteer. The stern slides on brake entry and settles faster on release. A held straight brake stops in less distance from the higher cruising speed.
- Stock race speed rises from 22 to 26.5 m/s before boost. The three free-roam speeds are 9, 19 and 28 m/s before river direction. Cups and Falls keep their original speed targets. Turn drag and acceleration change across modes.
- Chase closes in at speed. Reduced motion keeps the steady view. The engine and wind retain range above cruising speed. The first turn hint arrives earlier.
- Recorded challenges keep their original handling. Use Trophies to race an old personal best on its original rules. It stays saved until beaten and stays out of the faster solo overlay. Newly recorded runs use replay versions 6 and 7. Rooms signal their handling version independently of control codes.
- Timed bonuses and traffic encounters can differ. No changes to scoring formulas, unlocks, course geometry, save keys or payout rules. See UI.md for the drive and verification steps.

### Gameplay 07 · Local review

- Drift school now scores a gated drift and an exit before teaching bank recovery. Regular races give the exit cue priority and reserve the ready signal for enough speed.
- Rescues get clear pickup water. The pier separates job pay from discovery pay and shows a failed retry even after a previous win. Try again preselects the route. A failed festival run and a missed no-hit star get immediate feedback.
- Falls and Cup directions follow the channel. Cup results check flags, time and position individually. Wrecked boats no longer score Cup flags. No change to rival pace, paid amounts, course unlocks, competitive boat physics, network inputs or saved keys.
- Added deterministic gameplay checks to check.sh. See UI.md for the review route.

### Interface 06 · Local review

- Steering, braking and keyboard shortcuts respect the active panel. Open More with Space, close it with Escape and use F to return from Settings.
- Focus stays visible in scrollable panels and follows your selection in River Passport. Small screens have larger targets for map credits, community links and Boatyard controls.
- The Boatyard follows the selected language, including Khmer, Lao and Thai. Garage and invite copy now covers additional translated hints.
- A brighter More button, clearer paint tick and solid settings panel make choices easier to see. Reduced motion steadies the dock and both the cockpit and cinematic views.

### Interface 05 · Local review

- See which stars you have earned on the dock. Open your current goal to review all three challenges, switch courses or check your online scores.
- Trophies separates race finishes, licence stars, rank progress and monthly public rewards. Endless has its own entry below the circuit.
- Check the finish time, gates, drift count, damage and points lost alongside your payout. Circuit and season bonuses show as part of the total.
- See the rematch vote count and whether the next race needs Ready or starts on a countdown. The save format, payouts, scoring and room rules stay the same.

### Interface 04 · Local review

- Follow the next gate, clock and score on one strip. Gate results and damage warnings leave the space over your boat clear. Race positions stay visible online.
- Get a prompt to use W or Go after stopping. Steering and brake positions stay the same. The drift indicator changes when you hold the brake and turn.
- Pause to check your gate, score and hull. Open Controls for keyboard or touch tips. Online, the clock keeps running and the menu explains what happens to your boat.
- Added race cues in Khmer, Lao and Thai and a browser check for all five languages. No changes to race rules, saved progress or room messages.

### Interface 03 · Local review

- Choose a river before creating a room or finding opponents. Search just that course or all four. Cancel to change your choice.
- See who joined, who is ready and who starts the race. Copy a link or paste an invitation. If copying fails, the link is selected for manual sharing.
- See when a connection slows, when your seat is being checked and when you’re back online. An empty spectator list now has its own message.
- Private rooms, public matches and results use a compact two-column layout in short landscape windows. No referee, save or scoring rules changed.

### Interface 02 · Local review

- Start racing from the dock or take an optional four-move lesson with your steering and brake controls. Race now returns to the selected event. Practice uses a loan boat and awards no race progress.
- Look for the sunset and long-tail boat across the game and community hub. The same mark now appears on browser tabs.
- Use F for settings, including engine sound and reduced motion. Steering controls keep their size under a held thumb. Race messages have a darker background over bright water.

### Interface 01 · Local review

- Pick a course from a numbered grid. Use the left and right keys while the picker has focus. The lobby and dock show the same river line for each fixed race.
- See the next goal above its driving tip. Start a race from the right edge of the action row.
- Keep Back to dock, Cast off and Resume in reach while scrolling on short screens.
- Read the solo controls one move at a time in five languages. Garage and pause now place keyboard focus on a useful action.
- Follow the [shared interface guide](UI.md) for future game screens.

### Alpha 7 · Local review

- Choose **Any course** to look beyond your selected course when there is no exact public match. A pair locks the course. Private rooms stay separate.
- See the public search time and the countdown to the grid. A cancelled start or a rematch gets a fresh timer.
- Rival boats ease through delayed race updates and stop predicting movement during a long gap. The referee still decides every result.
- Finish all four River circuit races in any order for a one-time 200-credit bonus. The race log remembers earlier finishes on this browser. Pick a missing course straight from the card.
- See progress towards the next rank after a finish and the correct star count for the next licence.
- Show the weekly cup tab only when the race service supplies weekly standings.
- Spend less time drawing reflections, distant banks and instruments when frames slow down. Steering and physics keep their usual timing.

### Private race recovery

- Reclaim the same boat if the first Join reply gets lost. If the connection stays down, keep the room code ready for a manual retry.
- Keep a stopped boat stopped in the online race menu. Press W or Go to move again. The race clock keeps running.
- Navigate private rooms by keyboard, copy a link manually when clipboard access is blocked, and paste grouped room codes. Invitations now use all five game languages.
- Keep the steering arrows pointing in opposite directions when reduced motion is enabled.

## 0.1.0-alpha.6 · 2027-01-01 · Stay in the race

- See the course shape, pilots, host, Ready status and your connection in the race lobby.
- Recover a private seat on a short return from chat or a refresh. Paste a whole invitation message if needed.
- Retry interrupted race updates with increasing delays. Resume from the server’s controls without repeating a start, join or vote.

## 0.1.0-alpha.5 · 2026-12-31 · Race a friend

- Start a private race from Share. Open an invitation to join, then tap Ready. Paste a room link or code into Online if needed.
- Tap a saved pier through the position marker to start fresh.
- Comfort reduces reflection work under sustained load. Touchscreen racing instruments update at up to 30 Hz independently of physics and input.

## 0.1.0-alpha.4 · 2026-12-31 · First community contribution

Thank you [@Rishhhhh](https://github.com/Rishhhhh) for all four fixes.

- Selecting a pier on the chart or from the River Passport starts a fresh trip even when a bookmark is saved at the same pier.
- River Cup stage stars, personal bests and first-win credits require a first-place finish, the gate target and a finish within par.
- Races longer than the replay duration limit no longer offer a replay link that cannot be opened.
- The generated river index passes offline checks on Windows Git checkouts with CRLF line endings.

## 0.1.0-alpha.3 · 2026-12-30 · Two-thumb helm

- Hold Brake and the right arrow to drift. Slide your steering thumb inward to turn left, then back to turn right. A teal Drift indicator confirms the turn.
- On phones, Comfort spends less time on distant foliage, water reflections and dashboard redraws. The steering, physics and multiplayer update rate stay the same.

## 0.1.0-alpha.2 · 2026-12-30 · Compact helm

- Steer at either screen edge. Tap Brake to stop, hold for stronger braking or steer while holding to slide. Go resumes propulsion. In free roam, lower the anchor beside the chart and raise it from the pier.
- Crew partners share a finish deadline. A short receipt protects the last update if a partner leaves immediately.
- Open … for sound, graphics and nearby interactions.
- Reflections and scene resolution adapt during play. The speedometer stays sharp. A late steering update no longer releases the brake.
- Brake to a stop, tap Go to resume, or alternate Slow and Fast. Keyboard controls are Space, W and X. The community referee and replay decoder now accept the same drive controls.
- Added a contributor release checklist and automated candidate preparation. Production remains a separate SFE decision.

## 0.1.0-alpha.1 · 2026-12-30 · Community prerelease

- [Choose a river](https://github.com/starkfiber/MekongDriftCommunity/blob/v0.1.0-alpha.1/RIVERS.md) and coordinate work from two named landmarks.
- Shape a boat, save a design and test it solo in the local boatyard.
- [Download the alpha](https://github.com/starkfiber/MekongDriftCommunity/releases/tag/v0.1.0-alpha.1) · 727cba1

## Opening snapshot · 2026-12-30

- Published the community engine, multiplayer sandbox, editor, local gallery and test routes under MPL 2.0 at 4ab66b7.
