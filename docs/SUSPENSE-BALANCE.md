# Suspense director v3 — balance and comparative design review

## Method

Ran **32,000 seeded nights** (16,000 against each version), comprising **688,000 approaches**, using the actual versioned game generator. The sample contains 2,000 seeds for each of Quick, Full, Daily, and Campaign at Normal and Hard in v2 and v3. Every generated schedule was rebuilt and compared for determinism. Daily seeds are representative integers; the deployed Daily mode continues to use the actual UTC date. Campaign samples span stages one to three.
The reaction-policy simulation is illustrative: a sampled clue-aware player notices 96% of clues in Normal, 91% in Hard; recognition delay is uniformly modeled at 0.23–0.47 s and post-human-entry input delay at 0.16–0.34 s. The perfect-observation model uses 0.36 s recognition and 0.20 s input. The reveal-only model waits for the visible transformation and uses the same reaction delays. These assumptions are not measurements of real players.
The Last Route figures below are qualitative design-review scores based on observed public play and the upgrade/album menus, not an automated simulation of that game's implementation.

## Quick-mode measured changes

| Measurement | v2 Normal | v3 Normal | v3 Hard |
|---|---:|---:|---:|
| Approaches with threats | 81.6% | 56.0% | 61.0% |
| Completely safe groups | 18.3% | 36.1% | 31.5% |
| Empty approaches | 0.1% | 7.9% | 7.5% |
| First approach contains a threat | 0.0% | 57.9% | 64.2% |
| Last approach contains a threat | 100.0% | 54.0% | 60.5% |
| Nights with 4+ consecutive threat approaches | 99.2% | 21.2% | 33.0% |
| Disguised threats revealing ≤ 0.25 s before entry | 0.0% | 100.0% | 100.0% |
| Median reveal lead | 1.40 s | 0.18 s | 0.13 s |
| Median clue lead | 1.70 s | 2.21 s | 1.95 s |
| Minimum safe lock window | 0.34 s | 0.76 s | 0.48 s |
| Median approach length (before phone/gap) | 3.47 s | 5.26 s | 4.55 s |
| Warnings before no threat | 0.0% | 43.2% | 39.1% |
| Perfect-observation modeled survival | 100.0% | 100.0% | 100.0% |
| Sampled clue-aware modeled survival | 100.0% | 82.5% | 62.4% |
| Reveal-only modeled survival | 100.0% | 0.0% | 0.0% |

## v3 across all modes

| Mode | Threats | Earliest fair lock window | Perfect clue policy | Sampled clue policy | Reveal-only policy |
|---|---:|---:|---:|---:|---:|
| quick-normal | 56.0% | 0.76s | 100.0% | 82.5% | 0.0% |
| quick-hard | 61.0% | 0.48s | 100.0% | 62.4% | 0.0% |
| full-normal | 56.6% | 0.76s | 100.0% | 42.0% | 0.0% |
| full-hard | 61.8% | 0.48s | 100.0% | 12.7% | 0.0% |
| daily-normal | 56.0% | 0.76s | 100.0% | 82.5% | 0.0% |
| daily-hard | 61.0% | 0.48s | 100.0% | 62.4% | 0.0% |
| campaign-normal | 57.8% | 0.76s | 100.0% | 81.9% | 0.0% |
| campaign-hard | 62.8% | 0.48s | 100.0% | 61.8% | 0.0% |

Every v3 schedule passed the nonzero fair-window check, minimum 0.76 s Normal / 0.48 s Hard, the soft director's minimum safe/threat count constraints, and the check that the first disguised threat transforms within 0.25 s of reaching the door. Each mode contained all eight clue families. In Normal, always locking early can still reach dawn but rescues nobody; it cannot meet the Case Run target. These are survival policies, not rankings of individual players.

## Excitement design rubric (subjective, 0–100)

| Criterion | Weight | Previous TWR (v2) | Last Route | TWR v3 |
|---|---:|---:|---:|---:|
| Unpredictability and variation | 25 | 11 | 17 | 23 |
| Anticipatory suspense and clue-led decisions | 30 | 15 | 27 | 27 |
| Stakes and decision fairness | 20 | 15 | 19 | 18 |
| Pacing and atmosphere | 15 | 13 | 13 | 13 |
| Replay motivation | 10 | 8 | 10 | 8 |
| **Overall design score** | **100** | **62** | **86** | **89** |

The redesigned game scores higher on schedule unpredictability and makes a genuine clue-reading strategy essential. Last Route scores higher in long-term motivation and stakes: its observed fare target, lost nightly earnings, temporary equipment shop and permanent earned upgrades add an economy beyond surviving. Its early tutorial sequence is repeatable. The Wrong Number retains the single-button premise, cinematic rescues, explicit clue feedback, replay freeze frames and case collection; it intentionally does not copy the reference game's economy. Neither score represents empirical player enjoyment, measured retention, or a statistically established ranking. New cues and mobile visibility need real player feedback before further tuning.

Reference gameplay: [Last Route: Humans Only](https://lastroute.pages.dev/).

## Reproduction

Run `node tests/suspense-balance.cjs 2000` for the full JSON dataset. Run `node tests/suspense-engine.cjs` for actual JavaScript and canvas regressions; set `TWR_LEGACY_FILE` and `TWR_V2_FILE` to the archived v1 and previous v2 HTML to verify exact legacy schedules. The latter test also renders the eight new cue scenes and exterior reveal, checks clue replay, archived case data, campaign progress, and simulated livestream chat voting. The separate browser smoke test requires Chromium.

## Shelter equipment and final face cue

The follow-up simulation covers 32,000 seeded nights (688,000 approaches) across v2 and v3. Each v3 row below covers 2,000 nights. The sampled policy reacts in 230–470 ms and notices the initial clue 96% of the time on Normal or 91% on Hard. If it misses a clue, the revised policy assumes it notices the fully exposed face 400 ms before entry on Normal and 310 ms before entry on Hard. When charged, the porch light adds 240 ms, then recharges over two approaches.

| Mode | Normal, standard | Normal, light | Hard, standard | Hard, light |
| --- | ---: | ---: | ---: | ---: |
| Single Night, 12 | 94.0% | 97.9% | 73.05% | 88.1% |
| Single Night, 50 | 77.65% | 90.95% | 25.4% | 54.15% |
| Daily | 94.0% | Disabled | 73.05% | Disabled |
| Case Run, one night | 93.7% | 97.7% | 72.7% | 87.1% |

These percentages represent the timing model reaching dawn. They do not measure human accuracy, perception under crowding, or completion of all three Case Run nights. The model always catches the second cue, which can overestimate success. The minimum time between the last rescue or first signal, whichever comes later, and the first breach remained 760 ms on Normal and 480 ms on Hard. Use the faceBackup and porchLight fields for these updated policies. The original sampledClues field remains the earlier baseline.
