import React, { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { Send, Wifi } from 'lucide-react';
import MessageBubble from './MessageBubble';
import { usePractice } from '../../context/PracticeContext';

const QUICK_REPLIES = {
  client: [
    'Tried the 5:30 PM shutdown ritual!',
    'Can we reschedule Thursday by 30 mins?',
    'Thank you for the reflection note.',
  ],
  therapist: [
    'Shared your post-session reflection in Shared Notes.',
    'Looking forward to our session tomorrow at 11 AM.',
    'Take 3 slow breaths before we start.',
  ],
};

export default function ChatWindow({
  roomId = 'dr-sharma-cli_1',
  currentRole = 'client',
  currentName = 'Rohan Kulkarni',
}) {
  const { messagesByRoom, appendChatMessage, pushEvent } = usePractice();
  const messages = messagesByRoom[roomId] || messagesByRoom['dr-sharma-cli_1'] || [];

  const [draft, setDraft] = useState('');
  const [socketConnected, setSocketConnected] = useState(false);
  const [peerTyping, setPeerTyping] = useState(false);
  const socketRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
    const socketUrl = apiBase.replace(/\/api\/?$/, '');

    const socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 2,
      timeout: 2000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setSocketConnected(true);
      socket.emit('join_room', { roomId, senderRole: currentRole, senderName: currentName });
    });

    socket.on('connect_error', () => {
      setSocketConnected(false);
    });

    socket.on('room_history', (history) => {
      if (Array.isArray(history)) {
        history.forEach((m) => appendChatMessage(roomId, m));
      }
    });

    socket.on('receive_message', (msg) => {
      appendChatMessage(roomId, msg);
    });

    socket.on('peer_typing', ({ senderRole, isTyping }) => {
      if (senderRole !== currentRole) setPeerTyping(isTyping);
    });

    return () => {
      socket.disconnect();
    };
  }, [roomId, currentRole, currentName]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function dispatchText(rawText) {
    const text = rawText.trim();
    if (!text) return;

    if (socketConnected && socketRef.current) {
      socketRef.current.emit('send_message', {
        roomId,
        senderRole: currentRole,
        senderName: currentName,
        text,
      });
      socketRef.current.emit('typing', { roomId, senderRole: currentRole, isTyping: false });
    } else {
      const localMsg = {
        id: `local_${Date.now()}`,
        senderRole: currentRole,
        senderName: currentName,
        text,
        createdAt: new Date().toISOString(),
        readBy: [currentRole],
      };
      appendChatMessage(roomId, localMsg);
      pushEvent(
        'CHAT_MESSAGE',
        'Practice Thread',
        `${currentName}: "${text.slice(0, 48)}${text.length > 48 ? '…' : ''}"`
      );
    }
    setDraft('');
  }

  function handleSend(e) {
    e.preventDefault();
    dispatchText(draft);
  }

  function handleTypingChange(val) {
    setDraft(val);
    if (socketConnected && socketRef.current) {
      socketRef.current.emit('typing', {
        roomId,
        senderRole: currentRole,
        isTyping: val.length > 0,
      });
    }
  }

  const suggestions = QUICK_REPLIES[currentRole] || QUICK_REPLIES.client;

  return (
    <div className="card chat-shell">
      <div className="chat-header">
        <div>
          <p className="card-title" style={{ fontSize: '1.05rem' }}>
            Secure Session Chat
          </p>
          <p className="text-xs muted-text">
            {peerTyping ? 'Typing…' : 'Direct messaging between therapist and client'}
          </p>
        </div>
        <span className="badge badge-neutral">
          <Wifi
            className="icon-xs"
            style={{ color: socketConnected ? 'var(--sage)' : 'var(--sage)' }}
          />
          {socketConnected ? 'Connected' : 'Active'}
        </span>
      </div>

      <div className="chat-messages">
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            isMine={msg.senderRole === currentRole}
          />
        ))}
        <div ref={endRef} />
      </div>

      <div className="chat-quick-replies">
        {suggestions.map((q) => (
          <button
            key={q}
            type="button"
            className="chip-btn"
            style={{ fontSize: '0.7rem', padding: '0.24rem 0.6rem' }}
            onClick={() => dispatchText(q)}
          >
            + {q}
          </button>
        ))}
      </div>

      <form onSubmit={handleSend} className="chat-form">
        <input
          type="text"
          value={draft}
          onChange={(e) => handleTypingChange(e.target.value)}
          placeholder="Write a calm note…"
          className="input"
          style={{ borderRadius: '9999px' }}
        />
        <button type="submit" className="chat-send-btn" aria-label="Send message">
          <Send className="icon-sm" />
        </button>
      </form>
    </div>
  );
}
