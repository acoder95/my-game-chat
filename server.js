const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*' }
});

let gameState = { lastMove: 'هیچ', count: 0 };

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', connections: io.engine.clientsCount });
});

io.on('connection', (socket) => {
  socket.emit('gameUpdate', gameState);

  socket.on('chat', (text) => {
    io.emit('chat', text);
  });

  socket.on('move', (move) => {
    gameState.lastMove = move;
    gameState.count += 1;
    io.emit('gameUpdate', gameState);
  });

  socket.on('disconnect', () => {
    console.log('یک بازیکن خارج شد');
  });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log('سرور روی پورت ' + PORT + ' اجرا شد');
});
