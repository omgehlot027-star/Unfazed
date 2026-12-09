import React from 'react';

export default function Loader({ label = 'Preparing your space…' }) {
  return (
    <div className="loader-wrap">
      <div className="loader-spinner" />
      <p className="text-sm muted-text">{label}</p>
    </div>
  );
}
