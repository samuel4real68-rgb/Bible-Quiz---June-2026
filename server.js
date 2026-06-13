const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const { getShuffledQuestions } = require('./questions');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(express.static(path.join(__dirname, 'public')));
app.get('/player', (req, res) => res.sendFile(path.join(__dirname, 'public', 'player.html')));

// ── Game state ──
const games = {}; // gameCode -> game object

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function createGame(hostSocketId) {
  const code = generateCode();
  games[code] = {
    code,
    hostSocketId,
    players: {},       // socketId -> { name, score, answered }
    questions: [],
    currentQ: -1,
    phase: 'lobby',    // lobby | question | reveal | scoreboard | finished
    timer: null,
    timeLeft: 20,
  };
  return games[code];
}

function getLeaderboard(game) {
  return Object.values(game.players)
    .sort((a, b) => b.score - a.score)
    .map((p, i) => ({ rank: i + 1, name: p.name, score: p.score }));
}

function startQuestionTimer(game, code) {
  let t = 20;
  game.timeLeft = t;
  game.timer = setInterval(() => {
    t--;
    game.timeLeft = t;
    io.to(code).emit('timer', { timeLeft: t });
    if (t <= 0) {
      clearInterval(game.timer);
      revealAnswer(code);
    }
  }, 1000);
}

function revealAnswer(code) {
  const game = games[code];
  if (!game) return;
  clearInterval(game.timer);
  game.phase = 'reveal';
  const q = game.questions[game.currentQ];
  io.to(code).emit('reveal', {
    correctIndex: q.correctIndex,
    ref: q.ref,
    leaderboard: getLeaderboard(game).slice(0, 5),
    totalAnswered: Object.values(game.players).filter(p => p.answered).length,
    totalPlayers: Object.keys(game.players).length,
  });
}

function nextQuestion(code) {
  const game = games[code];
  if (!game) return;
  game.currentQ++;

  if (game.currentQ >= game.questions.length) {
    game.phase = 'finished';
    io.to(code).emit('gameOver', { leaderboard: getLeaderboard(game) });
    return;
  }

  // Reset answered flags
  Object.values(game.players).forEach(p => { p.answered = false; p.lastPoints = 0; });

  game.phase = 'question';
  const q = game.questions[game.currentQ];
  const payload = {
    index: game.currentQ,
    total: game.questions.length,
    cat: q.cat,
    q: q.q,
    options: q.options,
  };
  io.to(code).emit('question', payload);
  startQuestionTimer(game, code);
}

// ── Socket events ──
io.on('connection', (socket) => {

  // HOST creates game
  socket.on('hostCreate', () => {
    const game = createGame(socket.id);
    socket.join(game.code);
    socket.emit('gameCreated', { code: game.code });
  });

  // HOST starts quiz
  socket.on('hostStart', ({ code }) => {
    const game = games[code];
    if (!game || game.hostSocketId !== socket.id) return;
    if (Object.keys(game.players).length === 0) {
      socket.emit('error', { msg: 'No players have joined yet!' });
      return;
    }
    game.questions = getShuffledQuestions();
    io.to(code).emit('gameStarting');
    setTimeout(() => nextQuestion(code), 2000);
  });

  // HOST advances to next question
  socket.on('hostNext', ({ code }) => {
    const game = games[code];
    if (!game || game.hostSocketId !== socket.id) return;
    if (game.phase !== 'reveal') return;
    nextQuestion(code);
  });

  // HOST ends game early
  socket.on('hostEnd', ({ code }) => {
    const game = games[code];
    if (!game || game.hostSocketId !== socket.id) return;
    clearInterval(game.timer);
    game.phase = 'finished';
    io.to(code).emit('gameOver', { leaderboard: getLeaderboard(game) });
  });

  // PLAYER joins
  socket.on('playerJoin', ({ code, name }) => {
    const game = games[code];
    if (!game) { socket.emit('joinError', { msg: 'Game not found. Check the code.' }); return; }
    if (game.phase !== 'lobby') { socket.emit('joinError', { msg: 'Game already in progress.' }); return; }
    const trimmed = name.trim().slice(0, 20);
    if (!trimmed) { socket.emit('joinError', { msg: 'Please enter a name.' }); return; }
    const taken = Object.values(game.players).some(p => p.name.toLowerCase() === trimmed.toLowerCase());
    if (taken) { socket.emit('joinError', { msg: 'That name is already taken.' }); return; }

    game.players[socket.id] = { name: trimmed, score: 0, answered: false, lastPoints: 0 };
    socket.join(code);
    socket.data.code = code;

    socket.emit('joinedGame', { name: trimmed, code });
    // Update host lobby
    io.to(game.hostSocketId).emit('playerList', {
      players: Object.values(game.players).map(p => p.name),
      count: Object.keys(game.players).length
    });
  });

  // PLAYER answers
  socket.on('playerAnswer', ({ code, answerIndex }) => {
    const game = games[code];
    if (!game || game.phase !== 'question') return;
    const player = game.players[socket.id];
    if (!player || player.answered) return;

    player.answered = true;
    const q = game.questions[game.currentQ];
    const correct = answerIndex === q.correctIndex;
    let points = 0;
    if (correct) {
      // Time bonus: up to 500 pts base + up to 500 speed bonus
      points = 500 + Math.round((game.timeLeft / 20) * 500);
    }
    player.score += points;
    player.lastPoints = points;

    socket.emit('answerResult', { correct, points, totalScore: player.score });

    // Update host with answer count
    const answered = Object.values(game.players).filter(p => p.answered).length;
    const total = Object.keys(game.players).length;
    io.to(game.hostSocketId).emit('answerProgress', { answered, total });

    // Auto-reveal when all answered
    if (answered === total) {
      clearInterval(game.timer);
      revealAnswer(code);
    }
  });

  // Disconnect
  socket.on('disconnect', () => {
    const code = socket.data.code;
    if (!code || !games[code]) return;
    const game = games[code];
    if (game.hostSocketId === socket.id) {
      // Host left — end game
      io.to(code).emit('hostLeft');
      clearInterval(game.timer);
      delete games[code];
    } else if (game.players[socket.id]) {
      const name = game.players[socket.id].name;
      delete game.players[socket.id];
      if (game.phase === 'lobby') {
        io.to(game.hostSocketId).emit('playerList', {
          players: Object.values(game.players).map(p => p.name),
          count: Object.keys(game.players).length
        });
      }
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Bible Quiz server running on port ${PORT}`));
