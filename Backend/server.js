require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./src/app');
const connectDB = require('./src/config/db');
const { registerChatSockets } = require('./src/sockets/chatSocket');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
  } catch (err) {
    console.warn('Starting HTTP server without active MongoDB connection (check MONGO_URI):', err.message);
  }

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
      methods: ['GET', 'POST'],
    },
  });

  registerChatSockets(io);

  server.listen(PORT, () => {
    console.log(`Unfazed API + Socket.io running on http://localhost:${PORT}`);
  });
}

startServer();
