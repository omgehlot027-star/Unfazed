import React from 'react';
import { ShieldCheck, Clock3, ArrowUpRight, ArrowUpDown } from 'lucide-react';
import { formatDateShort } from '../../utils/formatters';

export default function ClientTable({
  clients,
  onSelectClient,
  selectedClientId,
  sortBy,
  onToggleSort,
}) {
  return (
    <div className="table-wrap">
      <table className="crm-table">
        <thead>
          <tr>
            <th>
              <button type="button" onClick={() => onToggleSort?.('name')}>
                Client <ArrowUpDown className="icon-xs" />
              </button>
            </th>
            <th>
              <button type="button" onClick={() => onToggleSort?.('status')}>
                Status <ArrowUpDown className="icon-xs" />
              </button>
            </th>
            <th>Tags</th>
            <th>Consent</th>
            <th>
              <button type="button" onClick={() => onToggleSort?.('lastSessionAt')}>
                Last Session <ArrowUpDown className="icon-xs" />
              </button>
            </th>
            <th className="text-right">Profile</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => {
            const isSelected = selectedClientId === client._id;
            return (
              <tr
                key={client._id}
                onClick={() => onSelectClient(client)}
                className={`crm-row ${isSelected ? 'is-selected' : ''}`}
                aria-selected={isSelected}
              >
                <td>
                  <p className="font-semibold">{client.name}</p>
                  <p className="text-xs muted-text">{client.email}</p>
                </td>
                <td>
                  <span
                    className={`badge ${
                      client.status === 'active'
                        ? 'badge-sage'
                        : client.status === 'onboarding'
                          ? 'badge-clay'
                          : 'badge-neutral'
                    }`}
                    style={{ textTransform: 'capitalize' }}
                  >
                    {client.status}
                  </span>
                </td>
                <td>
                  <div className="flex flex-wrap gap-1">
                    {(client.tags || []).map((tag) => (
                      <span key={tag} className="badge badge-neutral" style={{ fontSize: '0.68rem' }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="text-xs">
                  {client.consent?.accepted ? (
                    <span className="flex items-center gap-1 font-semibold" style={{ color: 'var(--sage)' }}>
                      <ShieldCheck className="icon-xs" /> Signed
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 font-semibold" style={{ color: 'var(--terracotta)' }}>
                      <Clock3 className="icon-xs" /> Pending
                    </span>
                  )}
                </td>
                <td className="tabular-num text-xs muted-text">
                  {formatDateShort(client.lastSessionAt)}
                </td>
                <td className="text-right">
                  <span
                    className="text-xs font-semibold flex items-center gap-1"
                    style={{ justifyContent: 'flex-end', color: 'var(--sage)' }}
                  >
                    {sortBy && isSelected ? 'Viewing' : 'Open'} <ArrowUpRight className="icon-xs" />
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
