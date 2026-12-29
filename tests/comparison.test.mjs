import test from 'node:test'
import assert from 'node:assert/strict'
import { Resvg } from '@resvg/resvg-js'
import jsQR from 'jsqr'
import { pairCard, comparisonCard } from '../src/pairart.ts'
import { caseFor, comparisons, comparisonURL } from '../src/comparisons.ts'
import { fromRun, toPersonal, personalURL } from '../src/receipt.ts'
import { runIndex } from '../src/core.ts'

function scan(svg) {
  const render = new Resvg(svg, { font: { loadSystemFonts: false } }).render()
  assert.equal(render.width, 1200)
  assert.equal(render.height, 630)
  return jsQR(new Uint8ClampedArray(render.pixels), render.width, render.height)?.data
}
test('case study cards retain both records in both languages', () => {
  assert.equal(new Set(comparisons.map((c) => c.slug)).size, comparisons.length)
  for (const c of comparisons) {
    assert.match(c.slug, /^[a-z0-9-]+$/)
    for (const lang of ['en', 'zh']) {
      const url = comparisonURL(c.pair, lang)
      assert.ok(url.includes('/c/' + c.slug + '/'))
      assert.equal(scan(pairCard(c.pair, lang, url)), url)
    }
  }
  const pair = [runIndex.get('sun-black'), runIndex.get('sun-warm')]
  assert.equal(caseFor(pair), undefined)
  assert.match(comparisonURL(pair, 'en'), /compare=sun-black~sun-warm/)
  assert.ok(pairCard(pair, 'zh', comparisonURL(pair, 'zh')).includes('无效输出'))
})
test('a personal comparison is unreviewed and its QR retains the reference', () => {
  const original = runIndex.get('h3lab-draft')
  const d = { ...fromRun(original), gpu: '4070', seconds: 721 }
  const target = personalURL(d, 'zh')
  const svg = pairCard([original, toPersonal(d)], 'zh', target)
  assert.ok(svg.includes('个人复测 · 未审核'))
  assert.equal(scan(svg), target)
  assert.ok(target.includes('h3lab-draft'))
})

test('three- and four-run ticket QR codes retain selection order and include failure states', () => {
  const rows = ['h3lab-draft', 'h3lab-long-oom', 'chris-repeat', 'wan24-dual'].map((id) =>
    runIndex.get(id),
  )
  for (const group of [rows.slice(0, 3), rows]) {
    for (const lang of ['zh', 'en']) {
      const url = comparisonURL(group, lang)
      const svg = comparisonCard(group, lang, url)
      assert.equal(scan(svg), url)
      assert.ok(svg.includes(lang === 'zh' ? '显存不足' : 'Out of memory'))
      assert.ok(svg.includes(lang === 'zh' ? '无完成用时' : 'No finish time'))
    }
  }
})
