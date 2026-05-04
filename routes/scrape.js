const express = require('express')
const router = express.Router()
const axios = require('axios')
const cheerio = require('cheerio')

router.post('/', async (req, res) => {
  const { url } = req.body
  if (!url) return res.status(400).json({ error: 'URL required' })
  try {
    const response = await axios.get(url, {
      timeout: 10000,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    })
    const $ = cheerio.load(response.data)
    $('script, style, nav, footer, header, aside, .ad, .advertisement').remove()
    const title = $('title').text().trim() || $('h1').first().text().trim()
    const text = $('article, main, .content, .post-content, body')
      .text().replace(/\s+/g, ' ').trim().slice(0, 4000)
    res.json({ title, text, url })
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch URL. The site may block scrapers.' })
  }
})

module.exports = router
