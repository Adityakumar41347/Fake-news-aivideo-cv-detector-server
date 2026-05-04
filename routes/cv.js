const express = require('express')
const router = express.Router()
const Groq = require('groq-sdk')
const Analysis = require('../models/Analysis')
const crypto = require('crypto')

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

const CV_SYSTEM_PROMPT = `You are an expert HR consultant and recruitment specialist with deep knowledge of CV/Resume analysis. Analyze the given CV/resume content and return ONLY a valid JSON object with these exact keys:
{
  "verdict": "one of: AI-GENERATED CV, LIKELY AI-WRITTEN, HUMAN-WRITTEN, PARTIALLY AI-ASSISTED, UNCERTAIN",
  "confidence": <integer 0-100>,
  "summary": "<one sentence verdict summary, max 12 words>",
  "ai_signals": ["<signs that suggest AI generation>"],
  "human_signals": ["<signs that suggest human writing>"],
  "warnings": ["<things to watch out for>"],
  "analysis": "<2-3 sentence detailed reasoning about writing style, structure, and authenticity>",
  "quality_score": <integer 0-100>,
  "quality_feedback": ["<specific CV improvement suggestions>"],
  "recommendation": "<one actionable sentence for the recruiter or candidate>"
}
Return ONLY the JSON object. No other text.`

router.post('/', async (req, res) => {
  const { text, jobTitle, company } = req.body
  if (!text) return res.status(400).json({ error: 'CV text is required' })

  try {
    const prompt = `Analyze this CV/Resume for AI generation and quality:

CV CONTENT:
${text}

${jobTitle ? `APPLIED FOR: ${jobTitle}` : ''}
${company ? `COMPANY: ${company}` : ''}

Check for: generic buzzwords, overly perfect formatting, lack of specific personal details, unnatural uniformity, suspiciously perfect grammar, missing personality, template-like structure, and other AI writing patterns.`

    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: CV_SYSTEM_PROMPT },
        { role: 'user', content: prompt }
      ],
      max_tokens: 1200,
      temperature: 0.3
    })

    const raw = response.choices[0].message.content.replace(/```json|```/g, '').trim()
    const data = JSON.parse(raw)
    const normalized = {
      ...data,
      red_flags: data.ai_signals || [],
      green_flags: data.human_signals || []
    }
    const shareId = crypto.randomBytes(8).toString('hex')

    const saved = await Analysis.create({
      user: req.user?._id || null,
      type: 'cv',
      input: text.slice(0, 1000),
      source: jobTitle || '',
      verdict: normalized.verdict,
      confidence: normalized.confidence,
      summary: normalized.summary,
      red_flags: normalized.red_flags,
      green_flags: normalized.green_flags,
      warnings: normalized.warnings || [],
      analysis: normalized.analysis,
      quality_score: normalized.quality_score,
      quality_feedback: normalized.quality_feedback || [],
      recommendation: normalized.recommendation,
      shareId
    })

    res.json({ ...normalized, _id: saved._id, shareId, createdAt: saved.createdAt })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
