import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  FileText,
  BarChart3,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function TherapistTabs() {
  const location = useLocation();
  const { therapist, entitlements } = useAuth();

  const tabs = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, exact: true },
    { to: '/dashboard/clients', label: 'Clients', icon: Users },
    { to: '/dashboard/schedule', label: 'Schedule', icon: CalendarDays },
    { to: '/dashboard/notes', label: 'Clinical Notes', icon: FileText },
    { to: '/dashboard/analytics', label: 'Insights', icon: BarChart3 },
  ];

  return (
    <div className="therapist-tabs-bar">
      <div className="container therapist-tabs-inner">
        <div className="tabs-list">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = tab.exact
              ? location.pathname === tab.to
              : location.pathname.startsWith(tab.to);
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={`tab-pill ${active ? 'is-active' : ''}`}
              >
                <Icon className="icon-xs" />
                {tab.label}
              </Link>
            );
          })}
        </div>

        <div className="tabs-meta">
          <span className="badge badge-neutral">
            Plan: <strong style={{ color: 'var(--ink)' }}>{entitlements?.displayName}</strong>
          </span>
          <Link to={`/${therapist?.slug || 'dr-sharma'}`} className="tabs-slug-link">
            Public Profile <ExternalLink className="icon-xs" />
          </Link>
        </div>
      </div>
    </div>
  );
}
