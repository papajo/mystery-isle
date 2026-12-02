# Idea #7: Mystery Isle — a 7-day group survival game inside MoodMingle's mood rooms (Dec 1, 2026)

**FOCUS**
1. **The game:** a new game mode inside MoodMingle (joshi's existing app, https://github.com/papajo/moodmingle), not a new app. A camp of players in a Vibe Room survives one island for 7 days. Each day the camp votes on one move: find food, find water, or build shelter. Survive all 7 days and the camp wins a shared island card. Tagline, used in the app: "Mystery Isle — a 7-day camp. Survive together, solve the isle." The 7 stays in the tagline, not the name (joshi's pick, Dec 2, 2026: "Mystery Isle", not "Mystery Isle 7").
2. **Why pair them:** MoodMingle already has the hard parts — mood matching (Vibing, Chill, Hyped, Low, Love), Vibe Rooms with live chat, Mood Boosters, and a private journal. It has no daily reason to come back. This game is that reason.
3. **Money, honestly:** MoodMingle is free today and charges nothing. Version 1 adds no charges. Later, if players return, a MoodMingle Plus at $4.99/month can sell extra islands, camp themes, and a private camp for friends. Most apps earn little — see the money picture below.

---

## Score (rubric, /40 — workings shown)

Each score is /10. Build & Operation (Op) Cost: 10 = cheapest and easiest to build and run.

| Part | Score | Why |
|---|---|---|
| Build & Op Cost | 8 | MoodMingle already has rooms, live chat, and users signed in by a name pick. New work is game logic only: 3 supplies, a daily vote, a 7-day state. No new server, no live artificial intelligence (AI) calls, $0 per play. It loses 2 points for chat safety work (see rules). |
| Organic Distribution (free spread, no paid ads) | 8 | The end-of-island card is made to share. Players invite friends to fill a camp. It gains 1 point over the stand-alone game (7) because MoodMingle rooms already group people. |
| Retention (players coming back) | 9 | A camp that stops playing loses the island, so players return daily for 7 days. After day 7, a new island starts. |
| Monetization (making money) | 7 | No charge in version 1. Later Plus sales are proven in this kind of app (Finch, below), but MoodMingle has no paying users yet, so this stays a guess until tested. |
| **Total** | **32/40** | Same total as the stand-alone island game. The pair trades a harder build for better spread. |

---

## Plan (PRD = product requirements document, plain version)

**What it is:** a game mode inside MoodMingle, played in a Vibe Room. A room becomes a camp for 7 days.

**How a day works:**
1. The island is made from the start date as the seed (the starting number for a random generator), so every camp on the same start date gets the same island: same weather, same events.
**The mystery (why the name fits):** each island has one mystery, picked from the same seed — for example, a locked hut, a light in the lighthouse at night, footprints that stop mid-beach, a message in a bottle, an old radio that plays one song, carvings on a stone. One clue shows each morning, with the event, before voting. Clues never change supplies and never block a vote. On day 7, after the camp survives, the answer is revealed in one short paragraph and printed on the island card ("Mystery solved: the lighthouse light was the old keeper's lamp on a timer" — the answer text is written per mystery in the code, at least 6 mysteries, each with 6 clues and 1 answer). A camp that gets washed ashore still keeps its clues.

2. Three supplies, shown as simple bars: Food, Water, Shelter. Each starts at 50 of 100.
3. Each day, every camp member votes once: **Forage** (food +20, water -10), **Fetch Water** (water +20, food -5), or **Build** (shelter +20, food -10, water -10). The most-voted move happens at day end. A tie: the move named first in this list wins — Forage, then Fetch Water, then Build. The rule is printed in the game, not hidden.
4. One event per day, from the seeded island: rain (water +15), storm (shelter -20 unless shelter is 60 or more, then -5), heat (water -15), calm (nothing). The event is shown in the morning, before voting, so the vote is a real choice.
5. If any supply hits 0 at day end, the camp does not die. It loses a day of progress: the island restarts at the next day count, supplies reset to 30, and the camp card shows "washed ashore once". MoodMingle is a feel-better app — no death, no shaming, no "your camp failed".
6. Survive to the end of day 7: the camp wins. Every member gets the island card (island name, 7 days, each member's display name, how many times washed ashore, and the mystery answer line) as a picture to share.

**Mood tie-in (the twist):** your mood that day gives your vote a small flavour, never an edge that can be bought:
- Vibing or Hyped: your vote also adds +2 to the camp's Spirit bar (a 4th bar that does nothing but show on the card — it is for fun and the card, and the game says so).
- Chill: no change.
- Low or Love: the camp sees a kind Mood Booster line that day (from the boosters MoodMingle already has).
Spirit never decides survival. Supplies alone decide survival. That rule is printed in the game.

**Who it's for:** MoodMingle's existing users first, worldwide. 18+ for the game rooms in version 1 (live chat with strangers plus a game is adult space; MoodMingle's other parts do not change).

**Platform:** MoodMingle as it stands — React (a JavaScript library for building web pages) front end with Vite (its build tool), Node.js + Express back end, SQLite database, Socket.io for live rooms. The game ships inside that app, on the web. No phone-store version in version 1, no new accounts, no new sign-in.

**Money for joshi:**
- **Version 1: $0 charged, $0 running cost.** No ads added, no purchases. The test is only: do camps finish 7 days, and do players come back?
- **Later, only if the test passes:** MoodMingle Plus, $4.99/month — private camps for friends, extra islands (volcano, snow, desert), camp themes, and playing a past island. One charge, plain words, cancel in one tap. No paid random items, no coins, no buying supplies, no buying votes — paid players must never beat free players.

**Must have (version 1, MVP = minimum viable product):**
1. A "Play Mystery Isle" entry inside a Vibe Room. Starting it turns that room into a camp for 7 days, with the island name and day count shown at the top of the room.
2. The daily loop above: morning event, one vote per member per day, day-end result with every number shown on its own line (what the vote added, what the event took, the new supply bars). No hidden maths.
3. The mystery: one seeded mystery per island, one clue each morning (shown with the event, before voting), the answer revealed on day 7 after survival and printed on the island card. At least 6 mysteries in the code, each with 6 clues and 1 written answer. Clues never affect supplies.
4. Supply bars (Food, Water, Shelter) plus the Spirit bar, labelled as fun-only.
5. The washed-ashore rule instead of death, exactly as written above.
6. The day-7 island card as a shareable picture: island name, days, member display names, washed-ashore count, Spirit total, and the mystery answer line. No scores ranking people, no "best player".
7. Camp state saved in the existing SQLite database, so a camp survives a server restart. One camp per room; a room can start a new island the day after one ends.
8. Safety basics for game rooms: display names only (as MoodMingle already does), a Leave button that works at once, a Report button on the camp screen that files the room name, day, and time for joshi to review, and no private messages between players added by this game.

**Nice to have (later):** private camps with an invite link, more islands, a camp journal entry written into the player's private MoodMingle journal on day 7 ("we made it"), and a gentle reminder the next day if a player's camp is waiting on their vote (only if the player turns reminders on).

**Out of scope:** a separate app; phone-store releases; any charge in version 1; death, lives, or failure screens; leaderboards between camps; private messages; live AI calls; new sign-in or accounts; collecting emails, locations, or any new personal data.

**Done when:** in a real Vibe Room with at least 2 players, joshi can start an island, see the morning event, vote, watch the day-end numbers add up line by line, play or fast-forward through 7 days in a test camp, get washed ashore once on purpose by letting a supply hit 0, and finish an island and share the card picture.

**Rough estimate (labelled an estimate):** 1 weekend for version 1 inside MoodMingle. The game logic is small; the day-end maths tests and the safety basics take the rest.

**Cost:** $0. No new services. MoodMingle's current running setup does not change.

---

## Money picture (facts checked Dec 1, 2026)

**Say it plainly:** version 1 makes $0 by design. It buys one fact — whether a daily game makes MoodMingle users return. If they do not return, Plus would sell to nobody, and no charge should be added.

**Real comparables (checked Dec 1, 2026):**
| App | What happened | Why it matters |
|---|---|---|
| **Finch: Self-Care Pet** (2021) | A mood and self-care app: daily small habits care for a virtual pet. Google Play shows 10 million or more installs. A third-party tracker (Sensor Tower, as reported in a June 2026 summary) estimated about $1 million/month in revenue — an estimate, not a figure from the maker. Its paid plan, Finch Plus, is listed from $5.99 to $9.99/month, with yearly options up to $69.99. | The closest match to MoodMingle's idea: mood + journal + a daily thing to care for, sold as a subscription. It proves people pay $5–$10/month in this exact space — at 10 million installs, after years. It is a ceiling, not a forecast. |
| **Wordle** (2021) | One puzzle a day, the same for everyone, with a shareable result card. It grew from 90 players a day in November 2021 to millions a day by January 2022, and The New York Times bought it for a price reported as "in the low seven figures". | Proves the daily, same-for-everyone, share-the-card loop spreads for free. Mystery Isle copies that loop: same island per start date, one card at the end. Wordle itself made no money when it spread — spread and money are two separate tests. |

**The maths, if Plus is added later (before tax; running cost per player is $0):**
| Scenario | Gross | After a 15% store cut, if sold in phone stores | Kept if sold on the web (card fees about 3%, a rough figure) |
|---|---|---|---|
| 100 Plus members at $4.99/month | $499/month | ~$424/month | ~$484/month |
| 1,000 Plus members at $4.99/month | $4,990/month | ~$4,242/month | ~$4,840/month |

Version 1 is web-only, so no store cut and no store fees apply unless a phone version is built later (Google Play $25 once, Apple Developer Program $99/year, if that day comes).

---

## Rules that shape the plan

- **No health claims.** MoodMingle and this game are for fun and company. Never write that they improve mood, health, or anything medical, in the app or anywhere public.
- **Chat safety is the real cost.** Live rooms with strangers need the Report button and joshi's review before any wider push. No private messages in version 1.
- **18+ game rooms.** MoodMingle's other screens do not change.
- **No bought edges.** If Plus is added later, it sells looks, islands, and private camps — never supplies, votes, or survival.

## 30-day test: keep or kill

Track: camps started, camps finished, players who return on day 2 and day 7, island cards shared.
- **KEEP if by day 30:** 20 or more camps started **and** at least half finish day 7 **and** at least 1 in 3 players returns on day 2. Then design Plus.
- **KILL if:** under 5 camps finish, or almost nobody returns on day 2. Cost: one weekend, $0.

---

## Feeder prompt (paste into Claude, Gemini, Codex or any coding agent)

```
Add a game mode called "Mystery Isle" to my existing app MoodMingle (repo: papajo/moodmingle). Read the repo first and follow its current patterns. Stack as it stands: React 18 + Vite + Tailwind CSS + Framer Motion + Socket.io client on the front end; Node.js + Express + SQLite + Socket.io on the back end (server/index.js). Moods already in the app: Vibing, Chill, Hyped, Low, Love. Rooms already exist (Vibe Rooms with live chat), plus Mood Boosters and a private Journal. Do not rebuild any of that. Give me every changed or new file with its exact path and full contents, plus the exact commands I must run myself.

GAME (inside a Vibe Room)
- A "Play Mystery Isle" button in a Vibe Room starts a camp: that room is a camp for 7 in-game days. One camp per room. A room can start a new island the day after one ends.
- The island is generated from the camp's start date as the seed for a seeded random generator, so every camp starting the same date gets the same island (same name, weather, events). Write unit tests proving the same start date always gives the same island.
- The mystery: each island has one mystery picked from the same seed, from a list of at least 6 written in the code (locked hut, lighthouse light at night, footprints that stop mid-beach, message in a bottle, an old radio that plays one song, stone carvings). Each mystery has 6 clue lines (one shown each morning, days 1-6, with the event and before voting) and 1 answer paragraph revealed on day 7 after the camp survives, and printed on the island card. Clues never change supplies, never block voting, and are kept if the camp is washed ashore. Write unit tests: same seed = same mystery and same clue order; day 7 reveal shows the answer for that mystery only.
- Supplies: Food, Water, Shelter, each 0-100, starting at 50. A 4th bar, Spirit, starts at 0 and is fun only — it never affects survival, and the screen says so in plain words.
- Each day, in order: (1) show the day's event before voting — rain (Water +15), storm (Shelter -20, or -5 if Shelter is 60 or more), heat (Water -15), calm (no change) — picked from the seeded island; (2) each camp member votes once for one move: Forage (Food +20, Water -10), Fetch Water (Water +20, Food -5), Build (Shelter +20, Food -10, Water -10); (3) at day end the most-voted move applies. Tie-break, printed in the game: Forage first, then Fetch Water, then Build. For a solo camp, the single vote applies at once when the player taps "End day".
- Mood flavour, applied at day end and shown on its own line: a voter whose MoodMingle mood that day is Vibing or Hyped adds +2 Spirit per such voter. Low or Love: show one Mood Booster line from the boosters already in the app. Chill: nothing. Spirit and boosters never change supplies.
- Day-end screen: show every number on its own line — the winning move and its changes, the event and its changes, each voter's Spirit change, and the new bars. No hidden maths, no single flat guess.
- Washed ashore, never death: if any supply is 0 after day end, supplies reset to 30, the day count does NOT go back, the camp's washed-ashore count goes up by 1, and the screen says plainly: "Washed ashore. Supplies reset to 30. Nobody is out." No failure screen, no shaming text, no lost streak message.
- Day 7 end, if the camp is still playing: the camp wins. Make an island card picture (island name, 7 days, member display names, washed-ashore count, Spirit total, and the mystery answer line — no ranking of players, no "best player") and a Share button using the phone/browser share sheet where available, with a download fallback.
- A real day is one calendar day. For testing, add a clearly marked test switch in code (a constant, off by default) that lets me end a day by hand, so a full island can be tested in minutes.

DATA AND CODE
- Save camp state in the existing SQLite database: camp id, room id, island seed and name, day count, the four bars, votes per member per day, washed-ashore count, start date, state (playing / won). A server restart must not lose a camp.
- Back end: extend server/index.js with the camp actions over the existing Socket.io rooms (start camp, cast vote, end-of-day result broadcast to the room). Keep the game's day-end maths in one shared module used by both server and tests, so the numbers on screen are the numbers tested.
- Front end: a CampScreen component inside the Vibe Room view (island name, day, event, bars, vote buttons, day-end lines, Leave and Report buttons), plus an IslandCard component for the day-7 picture. Match MoodMingle's current look (glass style, mood colours) — do not add a new colour scheme.

HARD RULES
- No health claims anywhere: never write that MoodMingle or this game improves mood, health, focus, or anything medical, in the app, the README, or any public text. It is a game for fun and company.
- No death, no lives, no failure or game-over screen, no streak-loss warnings, no leaderboards, no ranking of players or camps.
- No charges, no ads, no in-app purchases in this version. No paid random items, no coins, nothing that lets a player buy supplies, votes, or survival — now or wired in for later.
- No private messages between players. No new sign-in, no accounts, no collecting emails, locations, or any new personal data. Display names only, as the app already does.
- Safety: a Leave button that exits the camp at once, and a Report button on the camp screen that saves the room name, day, and time into the database for my review. Game rooms are labelled 18+ on the start screen.
- No invented data: never present made-up numbers, fake players, fake reviews, or fake revenue as real. Any sample camps in tests are labelled test data in the code.
- If a step fails (a package will not install, a test fails, the day-end maths disagrees with a hand check), STOP, show me the exact error, and say what you tried. Do not silently work around it or fake a result.
- Expand every acronym the first time it appears in any text you write for the app or README (for example, "MVP (minimum viable product)").

STEP ORDER
1. The shared game module: seeded island, mystery and clues, events, moves, day-end maths — with unit tests (same date = same island and same mystery; each move's changes; storm at Shelter 59 vs 60; tie-break order; washed ashore at 0; day 7 win).
2. Database tables + server camp actions over Socket.io, with a restart test.
3. CampScreen inside the Vibe Room + the day-end lines screen.
4. The island card picture + Share/download.
5. Leave + Report + the 18+ label on the camp start screen.
6. README section: how to start a camp, how to run the hand-ended-day test, and the test checklist below.

TEST CHECKLIST (give me exact steps)
- Two browsers, two display names, one room: start a camp in both, vote differently, end the day — both screens show the same bars and the same day-end lines.
- Hand-check one full day on paper from the lines shown: every bar matches.
- Force a supply to 0 in a test camp: washed ashore shows, supplies are 30, day count did not go back, nobody is removed.
- Storm day at Shelter 59 and at Shelter 60: the loss is -20 and -5 as written.
- Restart the server mid-camp: the camp is still there, same day, same bars.
- Test switch on: play a full island in minutes, reach day 7, share the card picture. Test switch off: a day ends only at calendar day end or, for a solo camp, by the End day tap.
- Report button: a report row appears in the database with room, day, and time.

DONE WHEN
In a real Vibe Room with at least 2 players I can start an island, see the morning event, vote, read the day-end numbers line by line, get washed ashore on purpose, finish a 7-day island with the test switch, and share the island card. Then tell me plainly what is left before other people should be invited into game rooms (your safety list), and stop. Do not publish, deploy, or invite anyone — I do that.
```

---

## Not confirmed (carry-over)
- **Finch figures** (10 million or more Google Play installs; about $1 million/month estimated revenue, June 2026; Plus prices) come from its store listing and third-party tracker summaries (Sensor Tower estimates, as reported), not from Finch's maker.
- **Wordle figures** (90 players a day in November 2021; millions a day by January 2022; sale price "in the low seven figures") are as reported by The New York Times and press coverage at the time.
- **MoodMingle's current user count is not stated here** — joshi has not given a number, and none is guessed. The 30-day test counts from zero.
- **The 1-in-3 day-2 return bar and the camp counts in the keep/kill test** are targets joshi and Muse set for this test, not industry figures.
