# mystery-isle
what’s happening in mystery island 7? check it out yourself 

This repository is MoodMingle with the **Mystery Isle** game mode added (see the Mystery Isle section below, and [PLAN.md](PLAN.md) for the plan). It was copied from [papajo/moodmingle](https://github.com/papajo/moodmingle) on Dec 2, 2026, without the committed `node_modules` folders and without the database file `server/moodmingle.db` (the server creates a fresh one on first start).

---

# MoodMingle 🌈

A social mood-matching application that connects people based on their current emotional state. Share your vibe, find your tribe, and connect with others who are feeling the same way.

![MoodMingle](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/React-18.2.0-61DAFB)
![Node](https://img.shields.io/badge/Node-18+-339933)

## ✨ Features

- **Mood Tracking** - Express your current emotional state with 5 different moods (Vibing, Chill, Hyped, Low, Love)
- **Real-time Matching** - Find others who share your current mood
- **Vibe Rooms** - Join mood-based chat rooms for real-time conversations
- **Mood Boosters** - Get inspired with quotes and GIFs tailored to your mood
- **Personal Journal** - Keep a private journal to reflect on your feelings
- **Mystery Isle** - An 18+ cooperative camp game inside a Vibe Room (see below)
- **Beautiful UI** - Modern glassmorphism design with smooth animations

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Socket.io Client** - Real-time communication
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **SQLite** - Database
- **Socket.io** - Real-time WebSocket communication
- **CORS** - Cross-origin resource sharing

## 📋 Prerequisites

- **Node.js** 18+ and npm
- **Git** (for cloning)

## 🚀 Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd MoodMingle
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
cd server
npm install
cd ..
```

## ⚙️ Configuration

### Environment Variables

See [ENV_SETUP.md](./ENV_SETUP.md) for detailed environment variable configuration.

**Quick Setup:**

1. **Frontend** (optional - defaults work for development):
   Create `.env` in the root directory:
   ```env
   VITE_API_URL=http://localhost:3001
   ```

2. **Backend** (optional - defaults work for development):
   Create `.env` in the `server/` directory:
   ```env
   PORT=3001
   FRONTEND_URL=http://localhost:5173
   DB_PATH=./moodmingle.db
   ```

## 🏃 Running the Application

### Development Mode

You need to run both the frontend and backend servers.

**Terminal 1 - Backend Server:**
```bash
cd server
npm run dev
```

The server will start on `http://localhost:3001` (or your configured PORT).

**Terminal 2 - Frontend:**
```bash
npm run dev
```

The frontend will start on `http://localhost:5173` (Vite default).

Open your browser and navigate to `http://localhost:5173`

### Production Build

**Build Frontend:**
```bash
npm run build
```

The built files will be in the `dist/` directory.

**Run Backend:**
```bash
cd server
npm start
```

## 📁 Project Structure

```
MoodMingle/
├── server/                 # Backend server
│   ├── index.js           # Express server & API routes
│   ├── package.json       # Server dependencies
│   └── moodmingle.db      # SQLite database (auto-created)
├── src/                    # Frontend source
│   ├── components/        # React components
│   │   ├── Journal.jsx
│   │   ├── Layout.jsx
│   │   ├── MatchFeed.jsx
│   │   ├── MoodBooster.jsx
│   │   ├── MoodTracker.jsx
│   │   └── VibeRoom.jsx
│   ├── config/            # Configuration files
│   │   └── api.js         # API URL configuration
│   ├── constants/         # Shared constants
│   │   └── moods.js       # Mood definitions
│   ├── contexts/          # React contexts
│   │   └── UserContext.jsx # User state management
│   ├── App.jsx            # Main app component
│   ├── main.jsx           # Entry point
│   └── index.css          # Global styles
├── package.json           # Frontend dependencies
├── vite.config.js         # Vite configuration
├── tailwind.config.js     # Tailwind configuration
└── README.md              # This file
```

## 🔌 API Documentation

### Base URL
```
http://localhost:3001/api
```

### Endpoints

#### User Management

**Create/Get User**
```http
POST /api/users
Content-Type: application/json

{
  "username": "string",
  "avatar": "string" (optional)
}
```

**Get User by ID**
```http
GET /api/users/:id
```

**Update User**
```http
PATCH /api/users/:id
Content-Type: application/json

{
  "status": "string" (optional),
  "avatar": "string" (optional)
}
```

#### Mood Management

**Get User's Latest Mood**
```http
GET /api/mood/:userId
```

**Set User's Mood**
```http
POST /api/mood
Content-Type: application/json

{
  "userId": number,
  "moodId": "string"
}
```

#### User Matching

**Get Users Matching Mood**
```http
GET /api/users/match/:moodId
```

Returns users with the specified mood who were active in the last hour.

#### Journal

**Get User's Journal Entries**
```http
GET /api/journal/:userId
```

**Save Journal Entry**
```http
POST /api/journal
Content-Type: application/json

{
  "userId": number,
  "text": "string",
  "date": "string",
  "time": "string"
}
```

#### Messages

**Get Room Messages**
```http
GET /api/messages/:roomId
```

### WebSocket Events

**Join Room**
```javascript
socket.emit('join_room', roomId)
```

**Send Message**
```javascript
socket.emit('send_message', {
  roomId: string,
  userId: number,
  user: string,
  text: string,
  time: string
})
```

**Receive Message**
```javascript
socket.on('receive_message', (data) => {
  // data: { id, roomId, userId, user, text, time }
})
```

## 🎨 Features in Detail

### Mood Tracking
- Select from 5 moods: 😊 Vibing, 😌 Chill, ⚡ Hyped, 😔 Low, 🥰 Love
- Mood is saved to your profile and used for matching
- Mood history is tracked in the database

### Match Feed
- See other users who share your current mood
- View user profiles with avatars and status
- Like users and start conversations
- Real-time updates as users change moods

### Vibe Rooms
- Join mood-based chat rooms
- Real-time messaging with Socket.io
- Message history persistence
- User identification in messages

### Mood Boosters
- Inspirational quotes tailored to your mood
- Animated GIFs to lift your spirits
- Content updates based on your current emotional state

### Journal
- Private journal entries
- Timestamp tracking
- Personal reflection space
- Entry history

## 🏝️ Mystery Isle (game inside a Vibe Room)

*Mystery Isle — a 7-day camp. Survive together, solve the isle.*

A cooperative camp game for fun and company. Game rooms are for adults: **18+ only** (18 years and older). No purchases, no ads, no coins, no rankings, no lives, and no game-over screen.

### How to start a camp

1. Pick a mood, open **Rooms**, and tap **Play Mystery Isle**.
2. Read the start screen (18+ label and rules), then tap **Start camp**. The room is now a camp for 7 in-game days. Other people in the same room tap **Play Mystery Isle → Join camp**.
3. Each day: read the morning event and the day's mystery clue, then each member votes once for Forage, Fetch Water, or Build.
4. A day ends at the end of the calendar day (server's local date). In a solo camp (one member), the day ends when that player votes and taps **End day**.
5. The day-end lines show every number: votes, the winning move and its changes, the event and its changes, each voter's Spirit change, and the new bars.
6. After Day 7 the mystery's answer is revealed and the camp gets an island card picture (with the answer line) with a **Share** button (phone or browser share sheet; download if sharing files is not available).
7. One camp per room. A room can start a new island the day after one ends.

Rules in short:

- Food, Water, Shelter start at 50 (0 to 100). Spirit starts at 0, is for fun only, and never changes supplies or the outcome.
- Events: rain Water +15; storm Shelter -20, or -5 if Shelter is 60 or more at the start of the day; heat Water -15; calm no change.
- Moves: Forage Food +20, Water -10; Fetch Water Water +20, Food -5; Build Shelter +20, Food -10, Water -10.
- At day end the winning move applies first, then the event. Tie-break: Forage, then Fetch Water, then Build. No votes means no move.
- Mood flavour (from each voter's MoodMingle mood when they voted): Vibing or Hyped +2 Spirit each; Low or Love shows one Mood Booster line; Chill nothing.
- If any supply is 0 after day end: "Washed ashore. Supplies reset to 30. Nobody is out." The day count does not go back.
- Mystery: each island has one of 6 mysteries, picked from the start date. One clue shows each morning on days 1 to 6. Clues never change supplies, never block a vote, and are kept if the camp washes ashore. The answer is revealed only after Day 7 ends.
- **Leave** exits the camp at once. **Report** saves the room name, day, and time to the `island_camp_reports` table for review.

Code: game maths and mysteries in `server/game/mysteryIsle.js` (shared by server and tests), storage in `server/game/campStore.js`, Socket.io events `camp:get`, `camp:start`, `camp:join`, `camp:leave`, `camp:vote`, `camp:end_day`, `camp:report`, broadcasts `camp:state` and `camp:day_result`. Screens: `src/components/CampScreen.jsx`, `src/components/IslandCard.jsx`.

### Hand-ended day test (test switch)

1. In `server/game/mysteryIsle.js` set `HAND_END_DAY_TEST_SWITCH = true`.
2. Restart the server (`cd server && npm run dev`).
3. Every camp member now sees **End day (test switch on)**. Tap it to end the day at once.
4. When finished, set it back to `false` and restart. Unit tests fail if it is left `true`.

Test-only tool (writes TEST DATA into the playing camp of a room; run from `server/`, then reload the camp screen):

```bash
node scripts/island-test-tool.js show  chill
node scripts/island-test-tool.js set   chill water=5          # force a supply low
node scripts/island-test-tool.js storm chill 59               # make today a storm, Shelter 59 (re-seeds: island name and mystery may change)
```

Room ids: `happy` (Vibing), `chill`, `energetic` (Hyped), `sad` (Low), `romantic` (Love).

### Automated tests

```bash
cd server && npm test                                  # includes mysteryIsle.test.js and campStore.test.js (restart test)
cd .. && npx vitest run src/components/__tests__/CampScreen.test.jsx
```

### Test checklist

1. **Two players, same lines.** Switch on. Start server and front end. Open two browsers (one normal, one private window), sign in as two different users, pick the same mood, open Rooms. Browser A: Play Mystery Isle → Start camp. Browser B: Play Mystery Isle → Join camp. A votes Forage, B votes Build. A taps End day. Check both screens show the same bars and identical day-end lines.
2. **Hand check.** On paper, start from the previous bars, apply the winning move's changes, then the event's changes (cap 0 to 100), then add +2 Spirit per Vibing/Hyped voter. Every bar must match the "Food:/Water:/Shelter:/Spirit:" lines.
3. **Washed ashore.** `node scripts/island-test-tool.js set <room> water=5`, reload, vote Forage (Water -10), end the day. Expect the line "Washed ashore. Supplies reset to 30. Nobody is out.", Food/Water/Shelter 30, day count moved forward (not back), washed-ashore count +1, both members still listed.
4. **Storm 59 vs 60.** `node scripts/island-test-tool.js storm <room> 59`, reload: morning says Shelter -20. Vote Forage, end day: line shows `Shelter 59 → 39 (-20)`. Repeat with `storm <room> 60`: morning says -5, line shows `Shelter 60 → 55 (-5)`.
5. **Restart.** Mid-camp, stop the server (Ctrl+C) and start it again. Reload both browsers: same island, same day, same bars, same votes.
6. **Full island.** Switch on: check a new clue shows each morning on days 1 to 6; tap End day until Day 7 ends; the answer line appears in the results and on the island card; tap Share (share sheet on phone, download on desktop). Switch off and restart: with two members there is no End day button and the screen says the day ends at the end of the calendar day; in a solo camp End day appears and works only after voting.
7. **Report.** Tap Report. Check: `sqlite3 server/moodmingle.db "SELECT * FROM island_camp_reports ORDER BY id DESC LIMIT 1;"` shows room name, day, and time.

## 📱 Testing on iPhone

**Quick Start:**
```bash
npm run ios:open
```

Then in Xcode:
1. Select your iPhone from device dropdown
2. Click Play button (▶️)
3. Trust developer on iPhone if prompted

**For detailed instructions:** See [IOS_TESTING_GUIDE.md](./IOS_TESTING_GUIDE.md)

**Quick Reference:** See [QUICK_IOS_TEST.md](./QUICK_IOS_TEST.md)

## 🧪 Development

### Code Quality

**Linting:**
```bash
npm run lint
```

### Testing

**Frontend Tests (Vitest):**
```bash
npm test              # Run tests
npm run test:ui       # Run tests with UI
npm run test:coverage # Run tests with coverage
```

**Backend Tests (Jest):**
```bash
cd server
npm test              # Run tests
npm run test:watch    # Run tests in watch mode
```

Test files are located in:
- Frontend: `src/**/__tests__/`
- Backend: `server/__tests__/`

### Database

The SQLite database (`moodmingle.db`) is automatically created on first server start. Tables include:
- `users` - User accounts
- `mood_logs` - Mood history
- `journal_entries` - Journal entries
- `messages` - Chat messages

### Adding New Features

1. **New Component**: Add to `src/components/`
2. **New API Endpoint**: Add to `server/index.js`
3. **New Database Table**: Add to `initializeTables()` in `server/index.js`
4. **New Constant**: Add to `src/constants/`

## 🐛 Troubleshooting

### Server won't start
- Check if port 3001 is available
- Verify Node.js version (18+)
- Check server logs for errors
- Ensure database file permissions

### Frontend can't connect to API
- Verify backend server is running
- Check `VITE_API_URL` in `.env`
- Check CORS configuration in server
- Verify network/firewall settings

### Database errors
- Delete `moodmingle.db` to reset database
- Check file permissions
- Verify SQLite3 is installed

### Socket.io connection issues
- Verify `VITE_SOCKET_URL` matches backend URL
- Check CORS settings in server
- Ensure Socket.io version compatibility

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 🙏 Acknowledgments

- Built with React and Express
- Icons by Lucide
- Animations by Framer Motion
- Styling with Tailwind CSS

## 📧 Support

For issues and questions, please open an issue on the repository.

---

**Made with ❤️ for connecting people through shared emotions**

