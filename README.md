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
