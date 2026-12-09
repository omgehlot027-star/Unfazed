import React from 'react';
import { FileDown, CheckCircle2, Printer } from 'lucide-react';
import { formatDateShort, formatInr } from '../../utils/formatters';
import Button from '../common/Button';

export default function InvoiceView({ payment, therapist, clientName }) {
  if (!payment) return null;

  const gstHalf = Math.round((payment.amount * 9) / 118);

  function handleDownloadReceipt() {
    const content = [
      'UNFAZED PRACTICE — GST-STYLE TAX INVOICE',
      '========================================',
      `Invoice Number : ${payment.invoiceNumber}`,
      `Date Issued    : ${formatDateShort(payment.paidAt)}`,
      `SAC Code       : 999312 (Counselling & Therapy Services)`,
      `Practitioner   : ${therapist?.name || 'Dr. Ananya Sharma'} (${therapist?.city || 'Bengaluru'})`,
      `Billed To      : ${clientName || 'Client'}`,
      `Transaction ID : ${payment.gateway_transaction_id}`,
      `Base Value     : INR ${payment.amount - gstHalf * 2}`,
      `CGST (9%)      : INR ${gstHalf}`,
      `SGST (9%)      : INR ${gstHalf}`,
      `Total Paid     : INR ${payment.amount}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${payment.invoiceNumber || 'unfazed-invoice'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="tactile-card p-6 stack-md">
      <div className="divider-bottom flex items-start justify-between gap-3">
        <div>
          <span className="badge badge-sage">
            <CheckCircle2 className="icon-xs" /> Paid
          </span>
          <h4 className="card-title mt-2">Tax Invoice {payment.invoiceNumber}</h4>
          <p className="text-xs muted-text">Issued {formatDateShort(payment.paidAt)}</p>
        </div>
        <div className="text-right">
          <p className="eyebrow muted-text">SAC 999312</p>
          <p className="tabular-num text-xl font-bold mt-1">{formatInr(payment.amount)}</p>
        </div>
      </div>

      <div className="grid grid-sm-2 text-xs">
        <div>
          <p className="muted-text">Practitioner</p>
          <p className="font-semibold mt-1">{therapist?.name || 'Dr. Ananya Sharma'}</p>
          <p className="muted-text">{therapist?.city || 'Bengaluru'}</p>
        </div>
        <div>
          <p className="muted-text">Billed To</p>
          <p className="font-semibold mt-1">{clientName || 'Client'}</p>
          <p className="tabular-num muted-text">{payment.gateway_transaction_id}</p>
        </div>
      </div>

      <div className="inset-panel flex items-center justify-between text-xs">
        <span className="muted-text">Includes CGST 9% + SGST 9% breakdown</span>
        <span className="tabular-num font-semibold">
          {formatInr(gstHalf)} + {formatInr(gstHalf)}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={handleDownloadReceipt} className="flex-1">
          <FileDown className="icon-sm" /> Download GST Receipt
        </Button>
        <Button variant="ghost" size="sm" onClick={() => window.print()}>
          <Printer className="icon-sm" /> Print
        </Button>
      </div>
    </div>
  );
}
