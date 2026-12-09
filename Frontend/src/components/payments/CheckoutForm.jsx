import React, { useState } from 'react';
import { Lock, CreditCard, CheckCircle2 } from 'lucide-react';
import Button from '../common/Button';
import { formatInr } from '../../utils/formatters';

export default function CheckoutForm({
  title,
  amountInr,
  clientName,
  clientEmail,
  onPaymentSuccess,
}) {
  const [processing, setProcessing] = useState(false);
  const [method, setMethod] = useState('upi');

  async function handlePay(e) {
    e.preventDefault();
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      onPaymentSuccess({
        gateway_transaction_id: `pay_RzpTest${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        invoiceNumber: `UNF-2026-${String(Date.now()).slice(-5)}`,
        amount: amountInr,
        method,
        paidAt: new Date().toISOString(),
      });
    }, 650);
  }

  return (
    <form onSubmit={handlePay} className="card p-6 stack-md">
      <div className="divider-bottom flex items-center justify-between gap-3">
        <div>
          <p className="eyebrow muted-text">Secure Session Checkout</p>
          <h3 className="card-title mt-1">{title}</h3>
        </div>
        <span className="tabular-num text-xl font-bold" style={{ color: 'var(--sage)' }}>
          {formatInr(amountInr)}
        </span>
      </div>

      <div className="inset-panel text-xs muted-text">
        Billing to <strong style={{ color: 'var(--ink)' }}>{clientName || 'Client'}</strong> (
        {clientEmail || 'client@example.in'})
      </div>

      <div className="field-group">
        <span className="field-label">Select payment method</span>
        <div className="grid grid-sm-3">
          {[
            { id: 'upi', label: 'UPI / GPay' },
            { id: 'card', label: 'Card' },
            { id: 'netbanking', label: 'Netbanking' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMethod(opt.id)}
              className={`slot-btn ${method === opt.id ? 'is-active' : ''}`}
              style={
                method === opt.id
                  ? { background: 'var(--sage-soft)', borderColor: 'var(--sage)', color: 'var(--sage-deep)' }
                  : {}
              }
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <Button type="submit" variant="terracotta" size="lg" fullWidth disabled={processing}>
        {processing ? (
          'Confirming your booking…'
        ) : (
          <>
            <CreditCard className="icon-sm" /> Pay {formatInr(amountInr)} Securely
          </>
        )}
      </Button>

      <p className="text-xs muted-text flex items-center justify-center gap-2">
        <Lock className="icon-xs" style={{ color: 'var(--sage)' }} />
        Instant slot confirmation • Automatic GST receipt
        <CheckCircle2 className="icon-xs" style={{ color: 'var(--sage)' }} />
      </p>
    </form>
  );
}
