import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { formatInr } from '../../utils/formatters';

export default function RevenueChart({ data = [], chartMode = 'area' }) {
  return (
    <div className="card p-6 stack-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="card-title">Monthly Practice Revenue</h3>
          <p className="text-xs muted-text mt-1">
            Total session & package payments compared with your net payout
          </p>
        </div>
        <span className="badge badge-sage tabular-num">Gross vs Net (INR)</span>
      </div>

      <div style={{ height: '19rem', width: '100%' }}>
        <ResponsiveContainer width="100%" height="100%">
          {chartMode === 'bar' ? (
            <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5DDD0" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#5B6660' }} />
              <YAxis
                tick={{ fontSize: 11, fill: '#5B6660' }}
                tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
              />
              <Tooltip
                formatter={(value) => formatInr(value)}
                contentStyle={{
                  backgroundColor: '#FAF7F2',
                  borderColor: '#E5DDD0',
                  borderRadius: '14px',
                  fontSize: '12px',
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                }}
              />
              <Bar dataKey="grossInr" name="Gross Revenue" fill="#2F5D50" radius={[6, 6, 0, 0]} />
              <Bar dataKey="netInr" name="Net Payout" fill="#C86D51" radius={[6, 6, 0, 0]} />
            </BarChart>
          ) : (
            <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="sageGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2F5D50" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#2F5D50" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="clayGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C86D51" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#C86D51" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5DDD0" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#5B6660' }} />
              <YAxis
                tick={{ fontSize: 11, fill: '#5B6660' }}
                tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
              />
              <Tooltip
                formatter={(value) => formatInr(value)}
                contentStyle={{
                  backgroundColor: '#FAF7F2',
                  borderColor: '#E5DDD0',
                  borderRadius: '14px',
                  fontSize: '12px',
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                }}
              />
              <Area
                type="monotone"
                dataKey="grossInr"
                name="Gross Revenue"
                stroke="#2F5D50"
                strokeWidth={2.5}
                fill="url(#sageGrad)"
              />
              <Area
                type="monotone"
                dataKey="netInr"
                name="Net Payout"
                stroke="#C86D51"
                strokeWidth={2}
                fill="url(#clayGrad)"
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
