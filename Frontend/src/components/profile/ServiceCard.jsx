import React from 'react';
import { Clock, Video, ArrowRight } from 'lucide-react';
import Button from '../common/Button';
import { formatInr } from '../../utils/formatters';

export default function ServiceCard({ service, isSelected, onSelect }) {
  return (
    <div
      className="tactile-card p-5 flex flex-col justify-between gap-4"
      style={
        isSelected
          ? { borderColor: 'var(--sage)', boxShadow: '0 0 0 2px rgba(47,93,80,0.16), var(--shadow-tactile)' }
          : {}
      }
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="badge badge-sage">
            <Video className="icon-xs" /> {service.mode || 'Video'}
          </span>
          <span className="text-xs muted-text tabular-num flex items-center gap-1">
            <Clock className="icon-xs" /> {service.durationMin} min
          </span>
        </div>

        <h3 className="card-title mt-3">{service.title}</h3>
        <p className="text-sm muted-text mt-2" style={{ lineHeight: 1.55 }}>
          {service.description}
        </p>
      </div>

      <div className="divider-top flex items-center justify-between gap-2">
        <div>
          <span className="tabular-num text-lg font-bold">{formatInr(service.priceInr)}</span>
          <span className="text-xs muted-text"> / session</span>
        </div>
        <Button
          variant={isSelected ? 'terracotta' : 'primary'}
          size="sm"
          onClick={() => onSelect(service)}
        >
          {isSelected ? 'Selected' : 'Choose'} <ArrowRight className="icon-xs" />
        </Button>
      </div>
    </div>
  );
}
