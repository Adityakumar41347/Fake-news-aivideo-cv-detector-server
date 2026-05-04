const express = require('express')
const router = express.Router()
const Analysis = require('../models/Analysis')
const auth = require('../middleware/auth')

// Get history
router.get('/', async (req, res) => {
  try {
    const { type, limit = 20, page = 1 } = req.query
    const filter = {}
    if (type) filter.type = type
    const total = await Analysis.countDocuments(filter)
    const items = await Analysis.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .select('type verdict confidence summary createdAt input source shareId isBookmarked')
    res.json({ items, total, page: parseInt(page), pages: Math.ceil(total / limit) })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// Get single
router.get('/share/:shareId', async (req, res) => {
  try {
    const item = await Analysis.findOne({ shareId: req.params.shareId })
    if (!item) return res.status(404).json({ error: 'Not found' })
    res.json(item)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.get('/:id', async (req, res) => {
  try {
    const item = await Analysis.findById(req.params.id)
    if (!item) return res.status(404).json({ error: 'Not found' })
    res.json(item)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// Toggle bookmark
router.patch('/:id/bookmark', async (req, res) => {
  try {
    const item = await Analysis.findById(req.params.id)
    if (!item) return res.status(404).json({ error: 'Not found' })
    item.isBookmarked = !item.isBookmarked
    await item.save()
    res.json({ isBookmarked: item.isBookmarked })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// Delete
router.delete('/:id', async (req, res) => {
  try {
    await Analysis.findByIdAndDelete(req.params.id)
    res.json({ success: true })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

module.exports = router
