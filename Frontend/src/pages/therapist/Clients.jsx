import React, { useMemo, useState } from 'react';
import { UserPlus, Search, Lock } from 'lucide-react';
import TherapistTabs from '../../components/common/TherapistTabs';
import ClientTable from '../../components/crm/ClientTable';
import ClientCard from '../../components/crm/ClientCard';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { useEntitlement } from '../../hooks/useEntitlement';
import { usePractice } from '../../context/PracticeContext';

export default function Clients() {
  const { clients, sessions, payments, notes, addClient } = usePractice();
  const [selectedClientId, setSelectedClientId] = useState(clients[0]?._id);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortAsc, setSortAsc] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [newClient, setNewClient] = useState({ name: '', email: '', phone: '', tags: 'Anxiety' });

  const { promptUpgrade, entitlements } = useEntitlement();

  const selectedClient =
    clients.find((c) => c._id === selectedClientId) || clients[0];

  const filtered = useMemo(() => {
    const list = clients.filter((c) => {
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      const q = search.toLowerCase();
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });

    return [...list].sort((a, b) => {
      const dir = sortAsc ? 1 : -1;
      if (sortBy === 'lastSessionAt') {
        const ta = a.lastSessionAt ? new Date(a.lastSessionAt).getTime() : 0;
        const tb = b.lastSessionAt ? new Date(b.lastSessionAt).getTime() : 0;
        return (ta - tb) * dir;
      }
      return String(a[sortBy] || '').localeCompare(String(b[sortBy] || '')) * dir;
    });
  }, [clients, search, statusFilter, sortBy, sortAsc]);

  function handleToggleSort(field) {
    if (sortBy === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortBy(field);
      setSortAsc(true);
    }
  }

  const cap = entitlements?.caps?.activeClients ?? 8;
  const withinCap = cap === -1 || clients.length < cap;
  const usagePct = cap === -1 ? 18 : Math.min(100, Math.round((clients.length / cap) * 100));

  function handleOpenAddClient() {
    if (!withinCap) {
      promptUpgrade(
        'add_active_client',
        `You have reached your active client limit (${clients.length}/${cap}) on the ${entitlements?.displayName} plan.`
      );
      return;
    }
    setAddOpen(true);
  }

  function handleCreateClient(e) {
    e.preventDefault();
    const created = addClient(newClient);
    setSelectedClientId(created._id);
    setNewClient({ name: '', email: '', phone: '', tags: 'Anxiety' });
    setAddOpen(false);
  }

  return (
    <div>
      <TherapistTabs />

      <div className="container page-section stack-md">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div style={{ minWidth: '16rem', flex: 1 }}>
            <p className="eyebrow">Client CRM & Intake</p>
            <h1 className="page-title">
              Your Clients ({clients.length} / {cap === -1 ? 'Unlimited' : cap})
            </h1>
            <div className="progress-track mt-2" style={{ maxWidth: '18rem' }}>
              <div className="progress-fill" style={{ width: `${usagePct}%` }} />
            </div>
          </div>

          <Button onClick={handleOpenAddClient}>
            {!withinCap ? <Lock className="icon-sm" /> : <UserPlus className="icon-sm" />}
            Add Client
          </Button>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-3">
          <div style={{ position: 'relative', flex: '1 1 16rem' }}>
            <Search
              className="icon-sm muted-text"
              style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by client name, email, or tag…"
              className="input"
              style={{ borderRadius: '9999px', paddingLeft: '2.5rem' }}
            />
          </div>

          <div className="preset-chips">
            {['all', 'active', 'onboarding'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`chip-btn ${statusFilter === st ? 'is-active' : ''}`}
                style={{ textTransform: 'capitalize' }}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-12 items-start">
          <div className="col-span-7">
            <ClientTable
              clients={filtered}
              selectedClientId={selectedClient?._id}
              onSelectClient={(c) => setSelectedClientId(c._id)}
              sortBy={sortBy}
              onToggleSort={handleToggleSort}
            />
          </div>

          <div className="col-span-5">
            <ClientCard
              client={selectedClient}
              sessions={sessions.filter((s) => s.client_id?._id === selectedClient?._id)}
              payments={payments.filter((p) => p.client_id?._id === selectedClient?._id)}
              notes={notes.filter((n) => n.client_id?._id === selectedClient?._id)}
            />
          </div>
        </div>
      </div>

      <Modal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New Client"
        subtitle="They will appear as onboarding until intake + digital consent are completed."
      >
        <form onSubmit={handleCreateClient} className="stack-sm">
          <input
            required
            placeholder="Client full name"
            value={newClient.name}
            onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
            className="input"
          />
          <input
            type="email"
            required
            placeholder="Client email"
            value={newClient.email}
            onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
            className="input"
          />
          <input
            placeholder="Phone (+91…)"
            value={newClient.phone}
            onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
            className="input"
          />
          <input
            placeholder="Tags (comma-separated, e.g. Burnout, Weekly)"
            value={newClient.tags}
            onChange={(e) => setNewClient({ ...newClient, tags: e.target.value })}
            className="input"
          />
          <Button type="submit" fullWidth>
            Save Client
          </Button>
        </form>
      </Modal>
    </div>
  );
}
