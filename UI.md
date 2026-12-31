# MekongDrift · River Rally

The boat, the light on the water and the shape of the selected river tell the player where they are. Place decisions at the edges of the frame. Give the next action the most contrast. Keep touch steering and the view ahead clear.

## The player journey

| Step | What the player should see | Interaction contract |
| --- | --- | --- |
| Arrive | Cần Thơ, the live boat, four ways to play | Solo stays the default. Online opens a room and Explore opens the map. |
| Pick a race | A numbered still, river line, course name and length | Highlight one course with a checked plate and gold edge. Reuse the centreline in the lobby. Endless shows a sample kilometre. |
| Choose a goal | The next star and a separate driving hint | The local duel uses its own turn-taking instruction. The existing game computes all goals. |
| Prepare | Drift school, Garage, Start race | Keep reading and keyboard order the same. Launch at the right edge, with a single primary button. |
| Find a crew | Course, status, invite details, Ready | Keep the server’s state visible. Keep Ready and the host’s Start action distinct in private rooms. Preserve the course preference. |
| Drive | A clear central channel and edge controls | Preserve brake, throttle and steering zones. Camera, more and pause share one size. |
| Pause | A short guide and a visible way back | Keep the clock warning for an online race, navigation for a trip, and appropriate controls for lessons and solo. |
| Return | Stamps, next course and best score | The log reads the existing save. Returning from a room restores focus to Online. |

## Building another surface

Use [system.css](engine/system.css) as the last game stylesheet. The system consumes the existing gold, safe margins, system typefaces, inline symbols and five course images. No extra font, texture or per-frame effects are required.

- Use a native button for an action, a link for navigation and a labelled dialog for a modal. Use the shared `.panel` class on menu containers. Leave `hidden` intact for inactive modes. Keep action IDs stable for the game and tests.
- Use `.gold` for a primary action. Use `aria-pressed` for a persistent choice and `aria-expanded` for a disclosure. Keep room eligibility and disabled states tied to the existing game or referee state. Reserve mint for live feedback and keyboard focus.
- Use `--deep` for the darkest field, `--panel` for menu surfaces, `--plate` for secondary buttons, `--paper` for names and `--muted` for details. Use `--line` for separators. Keep critical instructions off bright sky and water.
- Start with a 4 px unit, 12 px gap, 10 px control radius and 44 px minimum button target. Increase text height before squeezing Thai, Lao or Khmer. Leave room for a focus outline. Check the actual hit point at each edge.
- Use the system font, tabular digits for changing values, short location labels, clear mixed-case actions and an icon with a text alternative. Keep the racing wordmark as artwork.
- Keep transform and colour feedback brief. Respect reduced motion. Avoid real-time backdrop filters over the water. Never introduce a duplicate animation loop for the interface.
- Use one scrolling list between a stable heading and a stable action when options exceed the height. Restore focus on exit. Avoid moving an active action while the player chooses an option.

Desktop shows five courses together from 1000 × 561 CSS pixels. More compact layouts show one selection with previous, next, swipe and focused arrow keys. Short landscape hides secondary copy to protect the view.

## Local checks

Start the loopback game with `PORT=8707 node server.mjs`. Run `PORT=8707 node tests/ui-system.cjs` in another terminal with the existing Chrome and Playwright environment. It uses isolated browser storage. Test all five languages, course changes, garage, map, pause and focus. Run `sh check.sh` for deterministic game checks. For the original browser suites see [release checks](RELEASE.md) and use their configured loopback port.

Before any future promotion review the game bundle paths, the room service and replays together. This pass touches the presentation code inside drift.js. It introduces no new save version, purchase logic, network message or simulation rule.
