const express = require('express')
const router = express.Router()
const { analyzeNews, analyzeVideo, analyzeUrl } = require('../controllers/analyzeController')

// Optional auth middleware - works with or without login
const optionalAuth = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return next()
  try {
    const jwt = require('jsonwebtoken')
    const User = require('../models/User')
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = await User.findById(decoded.id).select('-password')
  } catch {}
  next()
}

router.post('/news', optionalAuth, analyzeNews)
router.post('/video', optionalAuth, analyzeVideo)
router.post('/url', optionalAuth, analyzeUrl)
router.use('/cv', optionalAuth, require('./cv'))

module.exports = router
