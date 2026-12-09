/**
 * Socket.io real-time therapeutic chat handler.
 * Supports rooms per therapist-client thread, typing indicators, and read receipts.
 */
function registerChatSockets(io) {
  const roomHistory = new Map();

  io.on('connection', (socket) => {
    socket.on('join_room', ({ roomId, senderRole, senderName }) => {
      if (!roomId) return;
      socket.join(roomId);
      const history = roomHistory.get(roomId) || [];
      socket.emit('room_history', history);
      socket.to(roomId).emit('participant_joined', { senderRole, senderName });
    });

    socket.on('send_message', ({ roomId, senderRole, senderName, text }) => {
      if (!roomId || !text) return;
      const message = {
        id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        roomId,
        senderRole,
        senderName,
        text,
        createdAt: new Date().toISOString(),
        readBy: [senderRole],
      };

      const history = roomHistory.get(roomId) || [];
      history.push(message);
      if (history.length > 100) history.shift();
      roomHistory.set(roomId, history);

      io.to(roomId).emit('receive_message', message);
    });

    socket.on('typing', ({ roomId, senderRole, isTyping }) => {
      if (!roomId) return;
      socket.to(roomId).emit('peer_typing', { senderRole, isTyping });
    });

    socket.on('mark_read', ({ roomId, readerRole }) => {
      if (!roomId) return;
      io.to(roomId).emit('messages_read', { roomId, readerRole, readAt: new Date().toISOString() });
    });
  });
}

module.exports = { registerChatSockets };
