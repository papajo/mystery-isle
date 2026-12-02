# CLAUDE.md

## Stack
- Front end: React 18, Vite, Tailwind CSS, Framer Motion, socket.io-client, lucide-react. Capacitor for iOS/Android.
- Back end: Node.js (ES modules), Express, SQLite (`sqlite` + `sqlite3`), Socket.io. Entry: `server/index.js`, DB helper: `server/db.js`.
- Game "Mystery Isle" (spec: PLAN.md in papajo/mystery-isle): rules and mysteries `server/game/mysteryIsle.js` (pure, shared by server + tests), storage `server/game/campStore.js`, UI `src/components/CampScreen.jsx`, `src/components/IslandCard.jsx`.

## Commands
- Install: `npm install` (root) and `cd server && npm install` (committed `server/node_modules` is incomplete).
- Run: `cd server && npm run dev` (port 3001) and `npm run dev` (root, port 5173).
- Server tests (Jest): `cd server && npm test`.
- Front-end tests (Vitest): `npx vitest run`. Lint: `npm run lint`.
- Island test tool: `cd server && node scripts/island-test-tool.js show|set|storm <roomId> ...`.

## Conventions
- Rooms are mood ids: happy, chill, energetic, sad, romantic.
- Glass look: `glass-panel`, colours from CSS vars in `src/index.css`; reuse mood gradients from `src/constants/moods.js`. No new colour scheme.
- Game maths only in `server/game/mysteryIsle.js`; every number shown comes from its lines.
- `HAND_END_DAY_TEST_SWITCH` stays `false` in commits (a unit test enforces it).
- Hard rules: no health claims, no death/lives/game-over/streak loss, no leaderboards or rankings, no purchases/ads/coins, no new personal data, no private messages in the game, 18+ label on the camp start screen.
- Sample data in tests is labelled TEST DATA.
