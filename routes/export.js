const express = require('express')
const router = express.Router()
const PDFDocument = require('pdfkit')
const Analysis = require('../models/Analysis')

router.get('/:id', async (req, res) => {
  try {
    const item = await Analysis.findById(req.params.id)
    if (!item) return res.status(404).json({ error: 'Not found' })

    const doc = new PDFDocument({ margin: 50 })
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename=analysis-${item._id}.pdf`)
    doc.pipe(res)

    // Header
    doc.fontSize(24).font('Helvetica-Bold').text('AI Content Detector', { align: 'center' })
    doc.fontSize(12).font('Helvetica').fillColor('#666').text('Analysis Report', { align: 'center' })
    doc.moveDown()
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke('#e5e5e5')
    doc.moveDown()

    // Verdict
    doc.fontSize(14).font('Helvetica-Bold').fillColor('#111').text('Verdict')
    doc.fontSize(20).font('Helvetica-Bold').fillColor(
      item.verdict.includes('FAKE') || item.verdict.includes('AI') ? '#e24b4a' :
      item.verdict.includes('REAL') || item.verdict.includes('CREDIBLE') ? '#639922' : '#ef9f27'
    ).text(item.verdict)
    doc.fontSize(12).font('Helvetica').fillColor('#333').text(`Confidence: ${item.confidence}%`)
    doc.moveDown()

    // Summary
    doc.fontSize(14).font('Helvetica-Bold').fillColor('#111').text('Summary')
    doc.fontSize(12).font('Helvetica').fillColor('#333').text(item.summary || '')
    doc.moveDown()

    // Analysis
    doc.fontSize(14).font('Helvetica-Bold').fillColor('#111').text('Detailed Analysis')
    doc.fontSize(12).font('Helvetica').fillColor('#333').text(item.analysis || '')
    doc.moveDown()

    // Red Flags
    if (item.red_flags?.length) {
      doc.fontSize(14).font('Helvetica-Bold').fillColor('#a32d2d').text('Red Flags')
      item.red_flags.forEach(f => doc.fontSize(11).font('Helvetica').fillColor('#333').text(`• ${f}`))
      doc.moveDown()
    }

    // Green Flags
    if (item.green_flags?.length) {
      doc.fontSize(14).font('Helvetica-Bold').fillColor('#3b6d11').text('Credibility Signals')
      item.green_flags.forEach(f => doc.fontSize(11).font('Helvetica').fillColor('#333').text(`• ${f}`))
      doc.moveDown()
    }

    // Recommendation
    doc.fontSize(14).font('Helvetica-Bold').fillColor('#111').text('Recommendation')
    doc.fontSize(12).font('Helvetica').fillColor('#333').text(item.recommendation || '')
    doc.moveDown()

    // Footer
    doc.fontSize(10).fillColor('#999').text(`Generated on ${new Date().toLocaleString()} | AI Detector v2.0`, { align: 'center' })

    doc.end()
  } catch (err) { res.status(500).json({ error: err.message }) }
})

module.exports = router
