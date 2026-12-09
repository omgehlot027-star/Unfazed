import React from 'react';
import { CheckCheck } from 'lucide-react';
import { formatSlotInTimezone } from '../../utils/formatters';

export default function MessageBubble({ message, isMine }) {
  return (
    <div className={`bubble-wrap ${isMine ? 'is-mine' : 'is-theirs'}`}>
      <span className="bubble-sender">{message.senderName}</span>
      <div className={`bubble ${isMine ? 'is-mine' : 'is-theirs'}`}>
        <p>{message.text}</p>
        <div className="bubble-meta tabular-num">
          <span>{formatSlotInTimezone(message.createdAt)}</span>
          {isMine && <CheckCheck className="icon-xs" />}
        </div>
      </div>
    </div>
  );
}
