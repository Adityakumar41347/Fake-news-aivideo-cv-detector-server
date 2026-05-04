const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const auth = require('../middleware/auth')

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' })

// Register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' })
  try {
    const exists = await User.findOne({ email })
    if (exists) return res.status(400).json({ error: 'Email already registered' })
    const user = await User.create({ name, email, password })
    const token = signToken(user._id)
    res.status(201).json({ token, user: { _id: user._id, name: user.name, email: user.email, theme: user.theme } })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' })
  try {
    const user = await User.findOne({ email })
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ error: 'Invalid email or password' })
    const token = signToken(user._id)
    res.json({ token, user: { _id: user._id, name: user.name, email: user.email, theme: user.theme } })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// Get me
router.get('/me', auth, (req, res) => {
  res.json({ user: req.user })
})

// Update theme
router.patch('/theme', auth, async (req, res) => {
  const { theme } = req.body
  await User.findByIdAndUpdate(req.user._id, { theme })
  res.json({ success: true })
})

module.exports = router
