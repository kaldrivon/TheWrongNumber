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
| Quick | 12 | A short run with an early chase |
| Full | 50 | The complete opening call and a longer night |
| Daily | 12 | The same sequence for everyone on the same difficulty, refreshed at midnight UTC |

**Normal** lets you keep playing after leaving people behind. **Hard** speeds up the chase and gives you less time to react. The run ends when you leave three or more people behind. In either difficulty, a single monster entering ends your run.

## Results and replays

The end screen shows your rescue count, monsters stopped, people left behind and closest successful escape. Your story ending appears separately. A perfect rescue means you survived without leaving anyone outside.

- **View results** opens a scrollable report for every approach, including a fatal encounter.
- **Watch attack** replays a capture outside a locked door when one occurred. Select a specific capture in the report to replay the whole group.
- **Best escape** and **Death replay** appear when available. Share a replay link to let friends watch it and try the same challenge.
- **Play again** retries the same sequence. Use **Menu** to choose another night.
- **Last results** opens your most recent completed report on this browser. Local storage keeps the report and personal bests by mode and difficulty. Clearing site data removes them.

The game uses synthesized dialogue, sudden sounds and horror imagery. Use **Sound** to mute or unmute. The opening tap enables audio on mobile Safari. Reduced motion skips the opening flicker and lightning.

## Run locally

Open `index.html` in a modern browser, or serve this directory with Python 3.

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/). The game is a single HTML file with embedded graphics, audio, CSS and JavaScript. No build, server database or account is required. Use the public HTTPS site for shareable links. Replay links recreate the encounter from its game settings and timing.

## Suspense encounters and case files

New nights mix the original six special events with four new, readable anomalies: the stray shadow, the silent runner, the missing second and the false silhouette. Quick and Daily nights include two of these encounters; Full nights include eight. Watch the street and listen for the intermittent calls. The lock is still the only gameplay control. The caller gives a short ring and a spoken, telephone-filtered warning before selected encounters. Captions remain visible for the full recording, but the actual clue must be observed. Fatal encounters explain the clue afterward in the night report.

- **Case files** collects individually illustrated monster specimens, distinct observed anomalies, playable intercepted call recordings, secret endings and three campaign notes. Discoveries are stored locally and never revealed by watching the livestream.
- **Case Run** sits alongside Quick, Full and Daily in the mode selector and is an optional three-night challenge. Each night has a rescue target; survive and reach the target to advance. The target rises across the three nights, and reached checkpoints persist separately for Normal and Hard. Quick, Full and Daily remain playable independently.
- New shared night/replay links include a `-v2` suffix. Existing links without the suffix retain their original seeded encounter schedules. New Daily challenges still use the same seed for every player.

## Endless livestream

Open [live.html](https://thewrongnumber.kaldrivon.com/live.html) for the vertical broadcast. It uses the same new encounter engine, original art and caller warnings, shows each night's rescue target and cumulative achieved targets, and automatically starts a fresh night after the result. It does not write the viewer's personal case files or campaign. The existing host controls, optional Social Stream Ninja/TikTok chat voting, no-vote autoplay fallback and audio activation are retained.

## Regression tests

The deterministic engine test runs the actual embedded JavaScript against a native canvas, tests 800 seeded schedules across game modes and difficulties, covers the archive and three-night case run, and exercises the livestream wrapper with a simulated chat socket. Run `node tests/suspense-engine.cjs` with `@napi-rs/canvas` available. To additionally compare the old release's seed schedules, set `TWR_LEGACY_FILE` to the prior index.html. Set `TWR_PREVIEW_DIR` to an existing directory to save rendered anomaly fixtures.

The browser smoke test is `node tests/suspense-smoke.cjs` with Playwright and a Chromium executable (set `CHROMIUM` if needed). It tests the actual mobile game and vertical livestream entry points, without connecting to TikTok.
