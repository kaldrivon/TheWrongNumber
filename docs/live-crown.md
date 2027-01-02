# The Crown You Owe — live reign

A separate original medieval strategy broadcast page. The Wrong Number's index and livestream are unaffected.

## OBS / Social Stream Ninja

- Open the original TikTok LIVE and operate the Social Stream Ninja Chrome extension exactly as for The Wrong Number.
- Use the browser source URL `https://thewrongnumber.kaldrivon.com/live-crown.html#ssn=YOUR_EXISTING_SESSION`, replacing the placeholder with the same session used by `live.html`. Keep the session fragment private and out of on-screen links.
- Recommended OBS canvas and browser source: 1080 × 1920 (portrait). The game always uses a 9:16 stage by default, including in a normal desktop Chrome window. Use `?layout=landscape` for a 1920 × 1080 landscape source.
- Enable OBS browser-source audio or capture the browser's application audio. If autoplay is blocked, interact with the page and click the music note or press M. Avoid capturing audio twice.
- The game starts, runs campaigns, and resets automatically. Audience polls open only after an actual TikTok chat message has arrived in the preceding 90 seconds (the same active-chat behavior as The Wrong Number). Otherwise the steward acts immediately after the normal readable scene dwell, with no vote countdown. Each displayed digit is a valid vote; one vote per unique viewer per poll, no carryover.
- The poll runs for 20 seconds by default to leave time for stream delay. Ties use the steward's recommendation if tied, otherwise the first tied choice. When no votes arrive, the steward chooses. If SSN disconnects during a vote, it closes promptly using valid votes already received; reconnection is automatic.
- Host may click a displayed choice or press 1–3 to resolve a poll. P pauses/resumes. M toggles the original instrumental score; S toggles game sound effects. A gold pointer tracks selected regions and physical orders; battle clash, archery, royal seal and ending sounds are synced to game actions.
- Optional query parameters (before #ssn): `?vote=25` (8–30 seconds), `?speed=1.5` (0.5–8x scene speed; vote countdown unchanged), `?difficulty=classic`, `?music=off`, `?sfx=off`, `?demo=1` (shows voting screens without chat for testing only; do not use for an idle livestream). By default the reigns alternate Classic and Veteran difficulty and three ruler profiles.
- The game keeps scores only for the current broadcast session, not the regular game save.

A private SSN session is never stored in the repository. The only network connection (apart from loading the local artwork and music) is the same SSN WebSocket transport used by live.html.

Run smoke and simulated-campaign tests (no npm packages):
```sh
node tests/crown-live.test.cjs
node tests/crown-live.test.cjs --random-votes
node tests/crown-live.test.cjs --idle
node tests/crown-live.test.cjs --chat
```
