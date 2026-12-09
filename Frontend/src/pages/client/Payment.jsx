import React, { useState } from 'react';
import { DEMO_PACKAGES, DEMO_THERAPIST } from '../../utils/demoData';
import { formatInr } from '../../utils/formatters';
import CheckoutForm from '../../components/payments/CheckoutForm';
import InvoiceView from '../../components/payments/InvoiceView';
import { usePractice } from '../../context/PracticeContext';

export default function Payment() {
  const { pushEvent, notify } = usePractice();
  const [selectedPkg, setSelectedPkg] = useState(DEMO_PACKAGES[0]);
  const [paidRecord, setPaidRecord] = useState(null);

  function handleSuccess(res) {
    setPaidRecord(res);
    pushEvent(
      'PACKAGE_PURCHASED',
      'Razorpay Webhook',
      `${selectedPkg.title} (${formatInr(selectedPkg.totalAmount)}) paid — Invoice ${res.invoiceNumber}.`
    );
    notify(`Package unlocked! Invoice ${res.invoiceNumber} ready.`);
  }

  return (
    <div className="container container-narrow page-section stack-lg">
      <div>
        <p className="eyebrow eyebrow-clay">Session Packages & Billing</p>
        <h1 className="page-title">Purchase a Continuity Pack</h1>
        <p className="text-sm muted-text mt-1">
          Lock in a lower per-session fee with {DEMO_THERAPIST.name} and receive a GST-style PDF
          invoice.
        </p>
      </div>

      <div className="grid grid-2">
        {DEMO_PACKAGES.map((pkg) => {
          const active = selectedPkg._id === pkg._id;
          return (
            <button
              key={pkg._id}
              type="button"
              onClick={() => {
                setSelectedPkg(pkg);
                setPaidRecord(null);
              }}
              className="card card-interactive p-5 text-left"
              style={{
                cursor: 'pointer',
                borderColor: active ? 'var(--sage)' : 'var(--border-warm)',
                background: active ? 'rgba(230, 239, 234, 0.45)' : 'var(--surface)',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold" style={{ color: 'var(--sage)' }}>
                  {pkg.sessionCount} Sessions
                </span>
                <span className="tabular-num text-sm font-bold">
                  {formatInr(pkg.totalAmount)}
                </span>
              </div>
              <h3 className="card-title mt-2">{pkg.title}</h3>
              <p className="text-xs muted-text mt-1">
                {formatInr(pkg.perSessionRate)}/session • Valid {pkg.validityDays} days
              </p>
            </button>
          );
        })}
      </div>

      {!paidRecord ? (
        <CheckoutForm
          title={selectedPkg.title}
          amountInr={selectedPkg.totalAmount}
          clientName="Rohan Kulkarni"
          clientEmail="rohan.k@example.in"
          onPaymentSuccess={handleSuccess}
        />
      ) : (
        <InvoiceView
          payment={paidRecord}
          therapist={DEMO_THERAPIST}
          clientName="Rohan Kulkarni"
        />
      )}
    </div>
  );
}
