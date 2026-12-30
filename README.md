# The Wrong Number · Last Shelter

[Play in your browser](https://thewrongnumber.kaldrivon.com/)

At 3 AM a stranger calls your house asking for the emergency shelter. Your address is on the evacuation notice. Someone is already running toward your door, and something is following them.

## How to play

When the bedside clock flickers **3:00 AM**, tap anywhere or press Enter. The phone rings and lightning reveals the street. Choose a night and difficulty, then select **Answer call**.

Watch the street. Let the survivors cross the threshold, then press **Lock Door** before a monster reaches you. Tap on mobile, click with a mouse, or press **Space**. If everyone is human, leave the door open. The game advances automatically.

People can stumble or stop to help. Disguised creatures can beg for help, too. Watch the runners closely. Lock too early and anyone left outside is at risk. Lock too late and the night is over.

A capture only starts after the door shuts with a runner and a monster outside. The exterior camera follows everyone left outside. If you lock the door during a rescue, the helper and fallen runner stay together as the attack begins. Each of the six monster body types has its own attack.

## Choose a night

| Mode | Approaches | What to expect |
| --- | ---: | --- |
| Single Night | 12 | A short run with a fresh seed |
| Single Night · Switch to 50 | 50 | The complete opening call and a longer night |
| Case Run | 3 × 12 | Survive and meet rising rescue targets |
| Daily | 12 | The same sequence for everyone on the same difficulty, refreshed at midnight UTC |

**Normal** lets you keep playing after leaving people behind. **Hard** speeds up the chase and gives you less time to react. The run ends when you leave three or more people behind. In either difficulty, a single monster entering ends your run.

## Shelter upgrades and calls

Completed nights bank your rescues locally, including rescues before a breach. Equip one tool from **Upgrades** for Single Night or Case Run. Daily and the livestream always use standard equipment.

- **Porch light** unlocks at 5 rescues. The true face appears 240 ms earlier on a charged approach. The light then recharges for two approaches.
- **Tape deck** unlocks at 12. Replay a warning before the approach starts and keep its clue on screen through the following three approaches.
- **Rain hood** unlocks at 20. Clear animated rain and mist, cut glare and emphasize abnormal shadows.

**Skip call**, Space or Enter dismisses an interim warning. This starts the approach from zero. Case Files keeps the recording for later. The archive has 25 entries across five sections.

Rain is selected from the night seed. The outdoor sound mix drops during calls. The abandoned New Year street uses `new-year-2027.webp` from December 30, 2026 through January 7, 2027 on the browser's clock. The original street returns on January 8, even in an open stream.

## Results and replays

The end screen shows your rescue count, monsters stopped, people left behind and closest successful escape. Your story ending appears separately. A perfect rescue means you survived without leaving anyone outside.

- **View results** opens a scrollable report for every approach, including a fatal encounter.
- **Watch attack** replays a capture outside a locked door when one occurred. Select a specific capture in the report to replay the whole group.
- **Best escape** and **Death replay** appear when available. Share a replay link to let friends watch it and try the same challenge.
- **Play again** retries the same sequence. Use **Menu** to choose another night.
- **Last results** opens your most recent completed report on this browser. Local storage keeps the report and personal bests by mode and difficulty. Clearing site data removes them.

The game uses synthesized dialogue, sudden sounds and horror imagery. Use **Sound** to mute everything or **Music** to mute only the score. The game and broadcast remember separate music settings. The score follows scene changes and elapsed time, independent of who is approaching. The opening tap enables audio on mobile Safari. Reduced motion skips the opening flicker and lightning.

## Run locally

Open `index.html` in a modern browser, or serve this directory with Python 3.

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/). Serve the repository root so the game can load night.mp3 and the companion art files. No build, server database or account is required. Use the public HTTPS site for shareable links. Replay links recreate the encounter from its game settings and timing.

## Suspense encounters and case files

New v3 nights use a seeded, weighted suspense director instead of a fixed encounter schedule. Harmless groups, empty streets, hidden impostors and visible chases can occur throughout a night. Eight learnable clue families include abnormal shadows, silent/gliding runners, a missing second, distorted headlights, mismatched reflections, a fixed gaze, a borrowed voice and an impossible smile. Watch the street and listen for the intermittent calls. The lock is still the only gameplay control. The telephone sometimes offers a warning about a later approach, including otherwise harmless groups. Captions remain visible for the entire spoken recording. The face begins to break disguise with 570 ms left on Normal and 480 ms on Hard. The full body changes just 0.13–0.23 seconds before the threshold in Normal and 0.09–0.17 seconds in Hard. The door remains instant; an exterior-camera reveal confirms successful clue-based locks, and death replays freeze briefly on missed clues. Fatal encounters explain the clue afterward in the night report.

- **Case files** collects individually illustrated monster specimens, distinct observed anomalies, playable intercepted call recordings, secret endings and three campaign notes. Discoveries are stored locally and never revealed by watching the livestream.
- **Case Run** sits alongside Single Night and Daily in the mode selector and is an optional three-night challenge. Each night has a rescue target; survive and reach the target to advance. The target rises across the three nights, and reached checkpoints persist separately for Normal and Hard. Quick, Full and Daily remain playable independently.
- New shared night/replay links use `-v3`. Previous `-v2` links and original unsuffixed links retain their exact seeded encounter schedules. Daily challenges still use the same seed for every player. Quick and Full offer both New Night and Retry Same Night.

## Endless livestream

Open [live.html](https://thewrongnumber.kaldrivon.com/live.html) for the vertical broadcast. It uses the same new encounter engine, original art and caller warnings, shows each night's rescue target and cumulative achieved targets, and automatically starts a fresh night after the result. It does not write the viewer's personal case files or campaign. The existing host controls, optional Social Stream Ninja/TikTok chat voting, no-vote autoplay fallback and audio activation are retained.

## Regression tests

The deterministic engine test runs the actual embedded JavaScript against a native canvas, tests 800 seeded schedules across game modes and difficulties, covers the archive and three-night case run, and exercises the livestream wrapper with a simulated chat socket. Run `node tests/suspense-engine.cjs` with `@napi-rs/canvas` available. To additionally compare the old release's seed schedules, set `TWR_LEGACY_FILE` to the prior index.html. Set `TWR_PREVIEW_DIR` to an existing directory to save rendered anomaly fixtures.

The browser smoke test is `node tests/suspense-smoke.cjs` with Playwright and a Chromium executable (set `CHROMIUM` if needed). It tests the actual mobile game and vertical livestream entry points, without connecting to TikTok.

For the full 32,000-night comparative simulation, risk windows, illustrative player policies, and qualitative benchmark against Last Route, see [Suspense balance report](docs/SUSPENSE-BALANCE.md).

### Character animation and portrait sightlines

All eleven painted humans retain their four running stride cells while facial clues are composited only over the registered face. The incorrect-stride anomaly now continues to animate (its gait cycles backward), genuine pauses plant the feet, and the gait follows path progress instead of a free-running zoom. Staggered stable lanes and soft perspective framing keep the face and lower-body clue zones visible in portrait crowds; the last visitor naturally grows closer after the others have crossed. The rescue pair retains its articulated lift while reserving room for the pursuer. The same renderer is used in the livestream and replays.

The canvas regression test verifies the 44 smile/fixed-gaze poses, six monster rigs and eleven victim response sequences, 12 cooperative rescue poses, and 48,696 conservative portrait sightline comparisons across 9,397 clue encounters at two phone-style viewport sizes. It also checks previous seeded night schedules when the archived releases are supplied.
