const Groq = require('groq-sdk')
const Analysis = require('../models/Analysis')
const crypto = require('crypto')

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

const SYSTEM_PROMPT = `You are an expert misinformation analyst and digital forensics specialist. Analyze the given content and return ONLY a valid JSON object with these exact keys:
{
  "verdict": "one of: LIKELY FAKE, LIKELY REAL, MISLEADING, CREDIBLE, UNCERTAIN, AI-GENERATED, DEEPFAKE LIKELY, LIKELY AUTHENTIC, SYNTHETIC CONTENT",
  "confidence": <integer 0-100>,
  "summary": "<one sentence verdict summary, max 12 words>",
  "red_flags": ["<short signal>"],
  "green_flags": ["<short positive signal>"],
  "warnings": ["<amber caution>"],
  "analysis": "<2-3 sentence detailed reasoning>",
  "recommendation": "<one actionable sentence>",
  "factCheckLinks": [{"title": "<site name>", "url": "<url to relevant fact check site>"}]
}
For factCheckLinks include 2-3 relevant fact checking sites like snopes.com, factcheck.org, politifact.com with relevant search URLs.
Return ONLY the JSON object. No other text.`

async function callGroq(prompt, model = 'llama-3.3-70b-versatile') {
  const response = await groq.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt }
    ],
    max_tokens: 1000,
    temperature: 0.3
  })
  const text = response.choices[0].message.content.replace(/```json|```/g, '').trim()
  return JSON.parse(text)
}

exports.analyzeNews = async (req, res) => {
  const { text, source, multiModel } = req.body
  if (!text) return res.status(400).json({ error: 'text is required' })
  try {
    const prompt = `Analyze this news content for misinformation:\n\nCONTENT: ${text}\n${source ? `SOURCE: ${source}` : ''}`
    const data = await callGroq(prompt)

    let model1 = null, model2 = null
    if (multiModel) {
      const [r1, r2] = await Promise.allSettled([
        callGroq(prompt, 'llama-3.3-70b-versatile'),
        callGroq(prompt, 'mixtral-8x7b-32768')
      ])
      if (r1.status === 'fulfilled') model1 = { verdict: r1.value.verdict, confidence: r1.value.confidence, summary: r1.value.summary }
      if (r2.status === 'fulfilled') model2 = { verdict: r2.value.verdict, confidence: r2.value.confidence, summary: r2.value.summary }
    }

    const shareId = crypto.randomBytes(8).toString('hex')
    const saved = await Analysis.create({
      user: req.user?._id || null,
      type: 'news', input: text, source: source || '',
      ...data, shareId, model1, model2
    })
    res.json({ ...data, _id: saved._id, shareId, createdAt: saved.createdAt, model1, model2 })
  } catch (err) { res.status(500).json({ error: err.message }) }
}

exports.analyzeVideo = async (req, res) => {
  const { text, platform, context, multiModel } = req.body
  if (!text) return res.status(400).json({ error: 'text is required' })
  try {
    const prompt = `Analyze this video for deepfake/AI generation signs:\n\nDESCRIPTION: ${text}\n${platform ? `PLATFORM: ${platform}` : ''}\n${context ? `CONTEXT: ${context}` : ''}`
    const data = await callGroq(prompt)

    let model1 = null, model2 = null
    if (multiModel) {
      const [r1, r2] = await Promise.allSettled([
        callGroq(prompt, 'llama-3.3-70b-versatile'),
        callGroq(prompt, 'mixtral-8x7b-32768')
      ])
      if (r1.status === 'fulfilled') model1 = { verdict: r1.value.verdict, confidence: r1.value.confidence, summary: r1.value.summary }
      if (r2.status === 'fulfilled') model2 = { verdict: r2.value.verdict, confidence: r2.value.confidence, summary: r2.value.summary }
    }

    const shareId = crypto.randomBytes(8).toString('hex')
    const saved = await Analysis.create({
      user: req.user?._id || null,
      type: 'video', input: text, source: platform || '',
      ...data, shareId, model1, model2
    })
    res.json({ ...data, _id: saved._id, shareId, createdAt: saved.createdAt, model1, model2 })
  } catch (err) { res.status(500).json({ error: err.message }) }
}

exports.analyzeUrl = async (req, res) => {
  const { url, multiModel } = req.body
  if (!url) return res.status(400).json({ error: 'url is required' })
  try {
    const axios = require('axios')
    const cheerio = require('cheerio')
    const response = await axios.get(url, { timeout: 10000, headers: { 'User-Agent': 'Mozilla/5.0' } })
    const $ = cheerio.load(response.data)
    $('script, style, nav, footer, header, aside').remove()
    const text = $('article, main, .content, body').text().replace(/\s+/g, ' ').trim().slice(0, 3000)

    const prompt = `Analyze this scraped news article for misinformation:\n\nSOURCE URL: ${url}\nCONTENT: ${text}`
    const data = await callGroq(prompt)
    const shareId = crypto.randomBytes(8).toString('hex')
    const saved = await Analysis.create({
      user: req.user?._id || null,
      type: 'url', input: text, url, source: url,
      ...data, shareId
    })
    res.json({ ...data, _id: saved._id, shareId, createdAt: saved.createdAt, scrapedText: text.slice(0, 200) + '...' })
  } catch (err) { res.status(500).json({ error: 'Failed to fetch URL: ' + err.message }) }
}
