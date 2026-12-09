const Lead = require('../models/Lead');

/**
 * Captures and routes client inquiries coming from a therapist's branded link (/:slug).
 */
async function createLeadForTherapist({ therapistId, name, email, phone, concern, source }) {
  return Lead.create({
    therapist_id: therapistId,
    name,
    email,
    phone,
    concern,
    source: source || 'branded_link',
    status: 'new',
  });
}

async function listLeadsForTherapist(therapistId) {
  return Lead.find({ therapist_id: therapistId }).sort({ createdAt: -1 }).lean();
}

module.exports = {
  createLeadForTherapist,
  listLeadsForTherapist,
};
