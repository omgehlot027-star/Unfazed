const PDFDocument = require('pdfkit');

/**
 * Generates a clean GST-style Indian therapy practice invoice as a Buffer.
 */
function generateInvoicePdfBuffer({ payment, therapist, client, description }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Header
    doc
      .fillColor('#2F5D50')
      .fontSize(22)
      .text('UNFAZED', 50, 50)
      .fontSize(10)
      .fillColor('#5B625D')
      .text('Practice Management & Clinical Billing', 50, 76);

    doc
      .fillColor('#1F2421')
      .fontSize(16)
      .text('TAX INVOICE', 400, 50, { align: 'right' })
      .fontSize(10)
      .fillColor('#5B625D')
      .text(`Invoice #: ${payment.invoiceNumber || `INV-${Date.now()}`}`, 350, 74, { align: 'right' })
      .text(`Date: ${new Date(payment.paidAt || payment.createdAt || Date.now()).toLocaleDateString('en-IN')}`, 350, 88, { align: 'right' });

    doc.moveTo(50, 115).lineTo(545, 115).strokeColor('#E5DDD0').stroke();

    // Provider & Client blocks
    doc
      .fillColor('#1F2421')
      .fontSize(11)
      .text('Practitioner', 50, 132)
      .fontSize(10)
      .fillColor('#5B625D')
      .text(therapist?.name || 'Therapist', 50, 148)
      .text(therapist?.credentials || '', 50, 162)
      .text(`City: ${therapist?.city || 'India'}`, 50, 176)
      .text(`GSTIN: ${therapist?.gstNumber || 'Exempt / Unregistered Healthcare Services'}`, 50, 190);

    doc
      .fillColor('#1F2421')
      .fontSize(11)
      .text('Billed To', 330, 132)
      .fontSize(10)
      .fillColor('#5B625D')
      .text(client?.name || 'Client', 330, 148)
      .text(client?.email || '', 330, 162)
      .text(client?.phone || '', 330, 176);

    // Line items table
    const tableTop = 235;
    doc.rect(50, tableTop, 495, 26).fill('#F3EDE2');
    doc
      .fillColor('#1F2421')
      .fontSize(10)
      .text('Description (SAC 999312)', 60, tableTop + 8)
      .text('Amount (INR)', 440, tableTop + 8, { width: 95, align: 'right' });

    const baseAmount = Number(payment.amount || 0);
    const gstAmount = Number(payment.gst_amount || 0);
    const totalPaid = baseAmount;

    doc
      .fillColor('#1F2421')
      .text(description || 'Psychological Counselling / Therapy Session', 60, tableTop + 40)
      .text(`INR ${baseAmount.toFixed(2)}`, 440, tableTop + 40, { width: 95, align: 'right' });

    doc.moveTo(50, tableTop + 72).lineTo(545, tableTop + 72).strokeColor('#E5DDD0').stroke();

    doc
      .fillColor('#5B625D')
      .text('GST (Healthcare Exemption / Included):', 300, tableTop + 88)
      .text(`INR ${gstAmount.toFixed(2)}`, 440, tableTop + 88, { width: 95, align: 'right' })
      .fillColor('#1F2421')
      .fontSize(12)
      .text('Total Paid:', 300, tableTop + 112)
      .text(`INR ${totalPaid.toFixed(2)}`, 440, tableTop + 112, { width: 95, align: 'right' });

    doc
      .fontSize(9)
      .fillColor('#5B625D')
      .text(`Transaction ID: ${payment.gateway_transaction_id || 'TEST_MODE'}`, 50, tableTop + 155)
      .text('Note: Clinical notes remain strictly confidential and separate from billing records.', 50, tableTop + 170);

    doc.end();
  });
}

module.exports = { generateInvoicePdfBuffer };
