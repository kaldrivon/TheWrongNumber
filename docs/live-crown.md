# The Crown You Owe — live reign

A separate original medieval strategy broadcast page. The Wrong Number's index and livestream are unaffected.

## OBS / Social Stream Ninja

- Open the original TikTok LIVE and operate the Social Stream Ninja Chrome extension exactly as for The Wrong Number.
- Use the browser source URL `https://thewrongnumber.kaldrivon.com/live-crown.html#ssn=YOUR_EXISTING_SESSION`, replacing the placeholder with the same session used by `live.html`. Keep the session fragment private and out of on-screen links.
- Recommended OBS canvas and browser source: 1080 × 1920 (portrait). A 1920 × 1080 landscape source is also supported.
- Enable OBS browser-source audio or capture the browser's application audio. If autoplay is blocked, interact with the page and click the music note or press M. Avoid capturing audio twice.
- The game starts, runs campaigns, and resets automatically. Audience polls accept the displayed digits from TikTok chat; one vote per unique viewer per poll, no vote carryover.
- The poll runs for 20 seconds by default to leave time for stream delay. Ties use the steward's recommendation if tied, otherwise the first tied choice. When no votes arrive, the steward chooses. Votes already received remain valid on a disconnect; reconnection is automatic.
- Host may click a displayed choice or press 1–3 to resolve a poll. P pauses/resumes. M toggles the original instrumental score.
- Optional query parameters (before #ssn): `?vote=25` (8–30 seconds), `?speed=1.5` (0.5–8x scene speed; vote countdown unchanged), `?difficulty=classic`, `?music=off`. By default the reigns alternate Classic and Veteran difficulty and three ruler profiles.
- The game keeps scores only for the current broadcast session, not the regular game save.

A private SSN session is never stored in the repository. The only network connection (apart from loading the local artwork and music) is the same SSN WebSocket transport used by live.html.

Run smoke and simulated-campaign tests (no npm packages):
```sh
node tests/crown-live.test.cjs
node tests/crown-live.test.cjs --random-votes
```
