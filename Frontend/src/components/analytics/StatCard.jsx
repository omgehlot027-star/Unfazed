import React from 'react';

export default function StatCard({ label, value, hint, icon: Icon, accent = 'sage' }) {
  return (
    <div className="card card-interactive p-5 flex items-start justify-between gap-3">
      <div>
        <p className="eyebrow muted-text">{label}</p>
        <p className="tabular-num mt-2" style={{ fontSize: '1.85rem', fontWeight: 800 }}>
          {value}
        </p>
        {hint && <p className="text-xs muted-text mt-1">{hint}</p>}
      </div>
      {Icon && (
        <span className={`icon-box ${accent === 'terracotta' ? 'icon-box-clay' : 'icon-box-sage'}`}>
          <Icon className="icon-md" />
        </span>
      )}
    </div>
  );
}
