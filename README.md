# Heroes of Faith — Live Bible Quiz

Multiplayer real-time Bible quiz for up to 40+ players. Built with Node.js + Socket.io.

---

## 🚀 Deploy to Railway (5 minutes)

### Step 1 — GitHub
1. Go to **github.com** → New repository → name it `bible-quiz`
2. Upload ALL files from this folder (drag & drop works)
3. Click **Commit changes**

### Step 2 — Railway
1. Go to **railway.app** → Sign in with GitHub (free)
2. Click **New Project → Deploy from GitHub repo**
3. Select your `bible-quiz` repo
4. Railway auto-detects Node.js and deploys — takes ~60 seconds
5. Click **Settings → Networking → Generate Domain**
6. Copy your public URL (e.g. `https://bible-quiz-production.up.railway.app`)

### Step 3 — Go Live!
- **Host opens:** `https://your-url.railway.app` (this is your host dashboard)
- **Players open:** `https://your-url.railway.app/player`
- Host clicks **Create New Game** → shares the 6-digit PIN
- Players enter the PIN + their name → Join
- Host clicks **Start Quiz** when everyone is in

---

## How It Works

| Who | URL | What they see |
|-----|-----|---------------|
| Host (1 person, on big screen) | `/` | Game PIN, player list, questions, leaderboard |
| Players (up to 40+) | `/player` | Join screen, answer buttons, score |

- Questions are shuffled randomly each game
- Answers A–D are randomly ordered each question
- Speed bonus: answer faster = more points (up to 1000 pts per question)
- Live leaderboard shown after every question
- Podium displayed at the end

---

## Quiz Content — 25 Questions
- **Moses** (6 questions)
- **Joshua** (5 questions)
- **David** (5 questions)
- **Esther** (5 questions)
- **Children of Israel in the Wilderness** (4 questions)

All answers include Bible references shown after reveal.

---

## Local Testing (optional)
```bash
npm install
node server.js
# Open http://localhost:3000 (host) and http://localhost:3000/player (player)
```
