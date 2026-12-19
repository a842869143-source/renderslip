import test from 'node:test'
import assert from 'node:assert/strict'
import { Resvg } from '@resvg/resvg-js'
import jsQR from 'jsqr'
import { authorOf, cardCredit, runIndex, runs, runURL } from '../src/core.ts'
import { card, badge } from '../src/art.ts'
import { toPersonal, fromRun, personalURL, decodeSlip } from '../src/receipt.ts'
test('English social images credit a public profile if the renderer lacks CJK glyphs', () => {
  const report = runIndex.get('genkit-ltx')
  assert.equal(authorOf(report), 'かみもと')
  assert.equal(cardCredit(report, 'zh'), authorOf(report))
  assert.ok(report.externalExample.startsWith('https://' + cardCredit(report, 'en') + '/'))
  assert.ok(card(report, 'en', runURL(report, 'en')).includes('note.com/sepiablue · CC BY 4.0'))
  for (const row of runs) assert.match(cardCredit(row, 'en'), /^[\x20-\x7e]+$/)
})

test('every public slip has a legible, scannable QR that points back to that record', () => {
  for (const r of runs) {
    const lang = 'en',
      target = runURL(r, lang)
    const graphic = card(r, lang, target)
    const image = new Resvg(graphic, { font: { loadSystemFonts: false } }).render()
    const qr = new Uint8ClampedArray(242 * 242 * 4)
    const pixels = image.pixels
    for (let i = 0; i < 242; i++) {
      const offset = ((181 + i) * 1200 + 860) * 4
      qr.set(pixels.subarray(offset, offset + 242 * 4), i * 242 * 4)
    }
    assert.equal(jsQR(qr, 242, 242)?.data, target, r.id)
    assert.ok(badge(r).startsWith('<svg'))
  }
})
test('a shared personal report remains labelled and cannot replace the source', () => {
  const original = runIndex.get('h3lab-draft')
  const d = { ...fromRun(original), mode: 'INT8 + LoRA', seconds: 705.102 }
  const link = personalURL(d, 'zh')
  const svg = card(toPersonal(d), 'zh', link, true)
  assert.ok(svg.includes('个人自报') && !svg.includes('YHK-AI'))
  const im = new Resvg(svg, { font: { loadSystemFonts: false } }).render()
  const url = jsQR(new Uint8ClampedArray(im.pixels), 1200, 630)?.data
  assert.equal(url, link)
  assert.deepEqual(decodeSlip(new URL(url).hash), d)
})
