import React, { useState } from 'react';
import { Lock, Eye, Sparkles, Plus } from 'lucide-react';
import TherapistTabs from '../../components/common/TherapistTabs';
import NoteEditor from '../../components/notes/NoteEditor';
import SoapTemplate from '../../components/notes/SoapTemplate';
import Button from '../../components/common/Button';
import { formatDateShort } from '../../utils/formatters';
import { useEntitlement } from '../../hooks/useEntitlement';
import { usePractice } from '../../context/PracticeContext';

export default function Notes() {
  const { canAccess, promptUpgrade } = useEntitlement();
  const { clients, notes, addNote } = usePractice();

  const [clientId, setClientId] = useState(clients[0]?._id || 'cli_1');
  const [noteType, setNoteType] = useState('private'); // private | shared
  const [format, setFormat] = useState('freeform'); // freeform | soap | dap
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [structuredFields, setStructuredFields] = useState({});
  const [clientPreviewOnly, setClientPreviewOnly] = useState(false);
  const [filterClient, setFilterClient] = useState('all');

  function handleFormatChange(nextFormat) {
    if (nextFormat === 'soap' && !canAccess('soapNotes')) {
      promptUpgrade(
        'soapNotes',
        'Structured SOAP clinical templates require the Growth or Practice plan.'
      );
      return;
    }
    if (nextFormat === 'dap' && !canAccess('dapNotes')) {
      promptUpgrade(
        'dapNotes',
        'Structured DAP clinical templates require the Growth or Practice plan.'
      );
      return;
    }
    setFormat(nextFormat);
  }

  function handleSaveNote(e) {
    e.preventDefault();
    addNote({
      clientId,
      type: noteType,
      format,
      title,
      content,
      structuredFields,
    });
    setTitle('');
    setContent('');
    setStructuredFields({});
  }

  const visibleNotes = notes.filter((n) => {
    const typeOk = !clientPreviewOnly || n.type === 'shared';
    const clientOk = filterClient === 'all' || n.client_id?._id === filterClient;
    return typeOk && clientOk;
  });

  return (
    <div>
      <TherapistTabs />

      <div className="container page-section stack-lg">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Session Notes & Takeaways</p>
            <h1 className="page-title">Private Clinical Notes & Shared Takeaways</h1>
          </div>

          <Button
            variant={clientPreviewOnly ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setClientPreviewOnly((prev) => !prev)}
          >
            <Eye className="icon-sm" />
            {clientPreviewOnly ? 'Showing Shared Notes Only' : 'Filter: Shared Notes Only'}
          </Button>
        </div>

        <div className="grid grid-12 items-start">
          {/* Note Composer */}
          <form onSubmit={handleSaveNote} className="col-span-7 card p-6 stack-md">
            <div className="grid grid-sm-2">
              <div className="field-group">
                <label className="field-label" htmlFor="note-client">
                  Client
                </label>
                <select
                  id="note-client"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="select input-warm"
                >
                  {clients.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <span className="field-label">Visibility Boundary</span>
                <div className="grid grid-sm-2" style={{ gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setNoteType('private')}
                    className={`slot-btn flex items-center justify-center gap-1 ${
                      noteType === 'private' ? 'is-active' : ''
                    }`}
                    style={
                      noteType === 'private'
                        ? {
                            background: 'var(--terracotta-soft)',
                            borderColor: 'var(--terracotta)',
                            color: '#9e4b32',
                          }
                        : {}
                    }
                  >
                    <Lock className="icon-xs" /> Private
                  </button>
                  <button
                    type="button"
                    onClick={() => setNoteType('shared')}
                    className={`slot-btn flex items-center justify-center gap-1 ${
                      noteType === 'shared' ? 'is-active' : ''
                    }`}
                    style={
                      noteType === 'shared'
                        ? {
                            background: 'var(--sage-soft)',
                            borderColor: 'var(--sage)',
                            color: 'var(--sage-deep)',
                          }
                        : {}
                    }
                  >
                    <Eye className="icon-xs" /> Shared
                  </button>
                </div>
              </div>
            </div>

            <div className="preset-chips">
              {[
                { id: 'freeform', label: 'Freeform Notes' },
                { id: 'soap', label: 'SOAP Template', gated: !canAccess('soapNotes') },
                { id: 'dap', label: 'DAP Template', gated: !canAccess('dapNotes') },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleFormatChange(opt.id)}
                  className={`chip-btn ${format === opt.id ? 'is-active' : ''}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                >
                  {opt.gated && (
                    <Sparkles className="icon-xs" style={{ color: 'var(--terracotta)' }} />
                  )}
                  {opt.label}
                </button>
              ))}
            </div>

            <input
              placeholder="Note title (e.g. Session #5 — Grounding Reflections)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input input-warm"
            />

            {format === 'freeform' ? (
              <NoteEditor value={content} onChange={setContent} />
            ) : (
              <SoapTemplate
                format={format}
                fields={structuredFields}
                onChange={setStructuredFields}
              />
            )}

            <Button type="submit" variant="primary" fullWidth>
              <Plus className="icon-sm" /> Save{' '}
              {noteType === 'private' ? 'Private Clinical Note' : 'Shared Client Note'}
            </Button>
          </form>

          {/* Saved Notes List */}
          <div className="col-span-5 stack-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="eyebrow muted-text">
                {visibleNotes.length} {clientPreviewOnly ? 'Shared' : 'Total'} Notes
              </span>
              <select
                aria-label="Filter notes by client"
                value={filterClient}
                onChange={(e) => setFilterClient(e.target.value)}
                className="select"
                style={{ width: 'auto', padding: '0.35rem 0.7rem', fontSize: '0.78rem' }}
              >
                <option value="all">All Clients</option>
                {clients.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {visibleNotes.map((n) => (
              <div key={n._id} className="tactile-card p-5 stack-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className={`badge ${n.type === 'private' ? 'badge-clay' : 'badge-sage'}`}>
                    {n.type === 'private' ? (
                      <Lock className="icon-xs" />
                    ) : (
                      <Eye className="icon-xs" />
                    )}
                    {n.type === 'private' ? 'Private Only' : 'Shared with Client'}
                  </span>
                  <span className="tabular-num text-xs muted-text">
                    {formatDateShort(n.createdAt)}
                  </span>
                </div>

                <h3 className="card-title">{n.title}</h3>
                <p className="text-xs font-semibold" style={{ color: 'var(--sage)' }}>
                  Client: {n.client_id?.name} • Format: {n.format?.toUpperCase()}
                </p>

                {n.content && (
                  <p className="text-sm soft-text" style={{ lineHeight: 1.55 }}>
                    {n.content}
                  </p>
                )}
                {n.structuredFields?.subjective && (
                  <p className="text-xs muted-text">
                    <strong>S:</strong> {n.structuredFields.subjective}
                  </p>
                )}
                {n.structuredFields?.data && (
                  <p className="text-xs muted-text">
                    <strong>D:</strong> {n.structuredFields.data}
                  </p>
                )}
                {n.structuredFields?.assessment && (
                  <p className="text-xs muted-text">
                    <strong>A:</strong> {n.structuredFields.assessment}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
