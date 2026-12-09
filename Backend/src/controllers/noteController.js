const SessionNote = require('../models/SessionNote');
const Client = require('../models/Client');
const { canAccess } = require('../services/entitlementService');
const { emitDomainEvent } = require('../services/notificationService');

exports.listTherapistNotes = async (req, res, next) => {
  try {
    const filter = { therapist_id: req.therapistId };
    if (req.query.clientId) filter.client_id = req.query.clientId;
    if (req.query.type) filter.type = req.query.type;

    const notes = await SessionNote.find(filter)
      .populate('client_id', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ notes });
  } catch (err) {
    next(err);
  }
};

exports.createNote = async (req, res, next) => {
  try {
    const format = req.body.format || 'freeform';

    // Structured SOAP/DAP templates are gated through the centralized Entitlement Service
    if (format === 'soap') {
      const gate = await canAccess(req.therapistId, 'soapNotes');
      if (!gate.allowed) {
        return res.status(403).json({ code: 'ENTITLEMENT_REQUIRED', ...gate });
      }
    }
    if (format === 'dap') {
      const gate = await canAccess(req.therapistId, 'dapNotes');
      if (!gate.allowed) {
        return res.status(403).json({ code: 'ENTITLEMENT_REQUIRED', ...gate });
      }
    }

    const note = await SessionNote.create({
      therapist_id: req.therapistId,
      client_id: req.body.clientId,
      session_id: req.body.sessionId || undefined,
      type: req.body.type === 'shared' ? 'shared' : 'private',
      format,
      title: req.body.title || 'Session Note',
      content: req.body.content || '',
      structuredFields: req.body.structuredFields || {},
    });

    if (note.type === 'shared') {
      const client = await Client.findById(req.body.clientId).lean();
      if (client) {
        await emitDomainEvent('POST_SESSION_FOLLOWUP', {
          clientName: client.name,
          recipientEmail: client.email,
          therapistName: req.therapist.name,
        });
      }
    }

    res.status(201).json({ note });
  } catch (err) {
    next(err);
  }
};

/**
 * CLIENT-FACING ROUTE — CRITICAL SECURITY BOUNDARY (Module 5).
 * Explicitly enforces `{ type: 'shared' }` at the database query AND serializer level.
 * Private clinical notes can NEVER be returned here.
 */
exports.getClientSharedNotes = async (req, res, next) => {
  try {
    const notes = await SessionNote.find({
      client_id: req.params.clientId,
      type: 'shared',
    })
      .select('title content format structuredFields createdAt therapist_id')
      .sort({ createdAt: -1 })
      .lean();

    const sanitized = notes.map((n) => ({
      _id: n._id,
      title: n.title,
      content: n.content,
      format: n.format,
      type: 'shared',
      createdAt: n.createdAt,
    }));

    res.json({ notes: sanitized });
  } catch (err) {
    next(err);
  }
};
