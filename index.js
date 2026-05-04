const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const mongoose = require('mongoose')
const rateLimit = require('express-rate-limit')

dotenv.config()

const app = express()

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again later.' }
})

const analyzeLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: 'Too many analysis requests per minute. Please wait.' }
})

const allowedOrigins = [
  'http://localhost:3000',
  'https://fake-news-aivideo-cv-detector.vercel.app'
]

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
    return callback(new Error('Not allowed by CORS'))
  },
  credentials: true
}))
app.use(express.json({ limit: '10mb' }))
app.use(limiter)

// MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err))

// Routes
app.use('/api/auth', require('./routes/auth'))
app.use('/api/analyze', analyzeLimiter, require('./routes/analyze'))
app.use('/api/history', require('./routes/history'))
app.use('/api/stats', require('./routes/stats'))
app.use('/api/scrape', require('./routes/scrape'))
app.use('/api/export', require('./routes/export'))

app.get('/', (req, res) => res.json({ status: 'AI Detector API v2.0 running' }))

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`))
