const express = require('express')
const router = express.Router()
const Analysis = require('../models/Analysis')

router.get('/', async (req, res) => {
  try {
    const total = await Analysis.countDocuments()
    const byType = await Analysis.aggregate([{ $group: { _id: '$type', count: { $sum: 1 } } }])
    const byVerdict = await Analysis.aggregate([{ $group: { _id: '$verdict', count: { $sum: 1 } } }])
    const avgConfidence = await Analysis.aggregate([{ $group: { _id: null, avg: { $avg: '$confidence' } } }])
    const recent = await Analysis.find().sort({ createdAt: -1 }).limit(7)
      .select('verdict confidence createdAt type')

    // Trend last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    const trend = await Analysis.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ])

    // Top red flags
    const topFlags = await Analysis.aggregate([
      { $unwind: '$red_flags' },
      { $group: { _id: '$red_flags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ])

    res.json({
      total,
      byType: Object.fromEntries(byType.map(b => [b._id, b.count])),
      byVerdict: Object.fromEntries(byVerdict.map(b => [b._id, b.count])),
      avgConfidence: Math.round(avgConfidence[0]?.avg || 0),
      trend,
      topFlags,
      recent
    })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

module.exports = router
