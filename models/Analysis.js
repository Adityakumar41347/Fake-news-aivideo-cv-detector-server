const mongoose = require('mongoose')

const analysisSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  type: { type: String, enum: ['news', 'video', 'image', 'url', 'cv'], required: true },
  input: { type: String, required: true },
  source: { type: String, default: '' },
  url: { type: String, default: '' },
  verdict: { type: String, required: true },
  confidence: { type: Number, required: true },
  summary: String,
  red_flags: [String],
  green_flags: [String],
  warnings: [String],
  analysis: String,
  quality_score: Number,
  quality_feedback: [String],
  recommendation: String,
  factCheckLinks: [{ title: String, url: String }],
  isBookmarked: { type: Boolean, default: false },
  shareId: { type: String, unique: true, sparse: true },
  model1: { verdict: String, confidence: Number, summary: String },
  model2: { verdict: String, confidence: Number, summary: String }
}, { timestamps: true })

module.exports = mongoose.model('Analysis', analysisSchema)
