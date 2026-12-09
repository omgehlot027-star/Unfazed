const mongoose = require('mongoose');
const Payment = require('../models/Payment');
const Session = require('../models/Session');
const Client = require('../models/Client');

/**
 * Practice Analytics using real MongoDB aggregation pipelines (Module 7).
 * Protected by requireEntitlement('advancedAnalytics').
 */
exports.getPracticeAnalytics = async (req, res, next) => {
  try {
    const therapistObjId = new mongoose.Types.ObjectId(req.therapistId);

    const [revenueByMonth, sessionBreakdown, activeClientStats] = await Promise.all([
      Payment.aggregate([
        { $match: { therapist_id: therapistObjId, status: 'paid' } },
        {
          $group: {
            _id: {
              year: { $year: { $ifNull: ['$paidAt', '$createdAt'] } },
              month: { $month: { $ifNull: ['$paidAt', '$createdAt'] } },
            },
            grossInr: { $sum: '$amount' },
            netInr: { $sum: '$net_amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Session.aggregate([
        { $match: { therapist_id: therapistObjId } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]),
      Client.aggregate([
        { $match: { therapist_id: therapistObjId } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const revenueTrend = revenueByMonth.map((row) => ({
      label: `${monthNames[(row._id.month || 1) - 1]} ${row._id.year}`,
      grossInr: row.grossInr,
      netInr: row.netInr,
      transactions: row.count,
    }));

    const totalSessions = sessionBreakdown.reduce((acc, s) => acc + s.count, 0);
    const noShows = sessionBreakdown.find((s) => s._id === 'no_show')?.count || 0;
    const completed = sessionBreakdown.find((s) => s._id === 'completed')?.count || 0;
    const noShowRate = totalSessions > 0 ? Number(((noShows / totalSessions) * 100).toFixed(1)) : 0;

    const activeClients =
      activeClientStats.find((c) => c._id === 'active')?.count || 0;
    const totalRevenueInr = revenueTrend.reduce((acc, m) => acc + m.grossInr, 0);

    res.json({
      summary: {
        totalRevenueInr,
        activeClients,
        totalSessions,
        completedSessions: completed,
        noShowRate,
      },
      revenueTrend,
      sessionBreakdown,
      activeClientStats,
    });
  } catch (err) {
    next(err);
  }
};
