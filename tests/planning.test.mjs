import test from 'node:test'
import assert from 'node:assert/strict'
import {
  empty,
  initial,
  runs,
  runIndex,
  queryFor,
  readQuery,
  search,
  vramSizes,
} from '../src/core.ts'
import { plan, targets, goal } from '../src/budget.ts'
import {
  comparisonURL,
  comparisons,
  parseSelection,
  toggleRun,
  asSelection,
} from '../src/comparisons.ts'
import { recordsCSV } from '../src/csv.ts'

const ids = (items) => items.map((r) => r.id)
const get = (id) => runIndex.get(id)

test('the GPU guide counts distinct devices, not runs, and keeps every plotted threshold honest', () => {
  const matrix = [
    ...targets.map(([, , f]) => f),
    ...vramSizes.map((n) => ({ ...empty, gpu: 'vram-' + n })),
    { ...goal, ram: 32 },
    { ...goal, samples: true, examples: true },
    { ...empty, pixels: 720, orientation: 'portrait' },
    { ...empty, task: 'i2v', engine: 'comfy', load: 'cold' },
    { ...empty, clip: 600 },
  ]
  for (const filters of matrix) {
    assert.deepEqual(readQuery(queryFor(filters)), filters)
    const actual = plan(filters)
    const expected = (budget) =>
      search({ ...filters, budget }, 'time')
        .filter((s) => s.flag === 'fit')
        .map((s) => s.run)
    assert.deepEqual(
      new Set(actual.matched.map((g) => g.gpu)),
      new Set(expected(filters.budget).map((r) => r.gpu)),
    )
    assert.equal(new Set([...actual.matched, ...actual.beyond].map((g) => g.gpu)).size, actual.total)
    for (const { minutes, count } of actual.bars)
      assert.equal(count, new Set(expected(minutes).map((r) => r.gpu)).size)
    for (const g of actual.matched) {
      assert.deepEqual(ids(g.results), ids(expected(filters.budget).filter((r) => r.gpu === g.gpu)))
      assert.equal(g.fastest, g.results[0])
    }
    for (const g of actual.beyond)
      assert.ok(g.results.every((r) => r.time > filters.budget * 60 && r.outcome === 'ok'))
    if (actual.next) {
      const expanded = plan({ ...filters, budget: actual.next.minute })
      assert.equal(expanded.matched.length - actual.matched.length, actual.next.additional)
      assert.ok(actual.next.additional > 0 && actual.next.minute > filters.budget)
    }
    if (actual.tighter) {
      const shortened = plan({ ...filters, budget: actual.tighter })
      assert.deepEqual(
        shortened.matched.map((g) => g.gpu),
        actual.matched.map((g) => g.gpu),
      )
      assert.equal(shortened.tighter, undefined)
      if (actual.tighter > 1)
        assert.ok(
          plan({ ...filters, budget: actual.tighter - 1 }).matched.length < actual.matched.length,
        )
    }
  }
})

test('changing only the wait limit leaves failed, unknown, and too-short records out', () => {
  const g = plan(goal)
  assert.equal(g.total, 10)
  assert.equal(g.matched.length, 8)
  assert.equal(g.matched[0].fastest.id, 'h3lab-draft')
  assert.equal(g.next.minute, 37)
  assert.equal(g.tighter, 14)
  assert.deepEqual(
    [10, 11, 12, 13, 14, 15].map((budget) => plan({ ...goal, budget }).matched.length),
    [3, 5, 5, 6, 8, 8],
  )
  assert.equal(plan({ ...goal, budget: 10 }).matched.length, 3)
  assert.equal(plan({ ...goal, ram: 32 }).matched.length, 3)
  assert.equal(plan({ ...initial, budget: 10.849 }).matched.length, 0)
  assert.equal(plan({ ...initial, budget: 10.85 }).matched.length, 1)
  assert.equal(plan({ ...empty, ram: 16 }, 'time', [get('pi-s2')]).total, 0)
  assert.equal(
    plan(
      empty,
      'time',
      runs.filter((r) => !r.time || r.outcome !== 'ok'),
    ).total,
    0,
  )
  assert.equal(
    plan({ ...empty, samples: true })
      .matched.flatMap((g) => g.results)
      .every((r) => r.sample),
    true,
  )
  assert.equal(readQuery(new URLSearchParams('samples=0')).samples, false)
  assert.ok(plan({ ...empty, samples: true }).matched.length < plan(empty).matched.length)
})

test('a third or fourth run never evicts an earlier one or aliases a two-run story', () => {
  const first = comparisons[0].pair
  const four = [...first, ...comparisons[1].pair]
  const selection = four.reduce(toggleRun, [])
  assert.deepEqual(selection, four)
  assert.equal(toggleRun(selection, get('sun-warm')), selection)
  assert.deepEqual(toggleRun(selection, four[2]), [four[0], four[1], four[3]])
  for (const selection of [four.slice(0, 3), four]) {
    const url = new URL(comparisonURL(asSelection(selection), 'zh'))
    assert.equal(url.searchParams.get('lang'), 'zh')
    assert.deepEqual(parseSelection(url.searchParams.get('compare')), selection)
  }
  assert.equal(asSelection([{ ...first[0] }, first[1]]), undefined)
  for (const key of [
    '',
    'h3lab-draft',
    'h3lab-draft~h3lab-draft',
    'h3lab-draft~missing~sun-warm',
    ids(four).join('~') + '~sun-warm',
    ids(four).join('~') + '~',
  ])
    assert.equal(parseSelection(key), undefined)
})

test('spreadsheet export keeps source URLs, failures and raw time, and excludes personal content', () => {
  const csv = recordsCSV([get('h3lab-draft'), get('rw-11')], 'en')
  const [header, first, failed] = csv.slice(1).split('\r\n')
  assert.ok(csv.startsWith('\ufeff'))
  assert.ok(header.includes('"Render time (s)","Stopped after (s)"'))
  assert.ok(first.includes(',650.96,,'))
  assert.ok(first.includes('/BENCHMARK.md#L32'))
  assert.ok(failed.includes(',,246,'))
  assert.ok(recordsCSV(runs, 'zh').includes('成片时长'))
  assert.throws(() => recordsCSV([{ ...get('h3lab-draft'), author: 'private' }], 'en'), /Only public/)
})

test('untimed or failed attempts retain hard requirements without using their stopped times', () => {
  const rows = plan(goal).excluded
  assert.equal(rows.length, 8)
  assert.ok(rows.includes(get('h3lab-long-oom')))
  assert.ok(rows.includes(get('h3lab-probe')))
  assert.ok(!rows.includes(get('ajay-oom')))
  assert.ok(rows.every((r) => !r.time))
  assert.deepEqual(plan({ ...goal, budget: 1 }).excluded, rows)
  const capped = plan({ ...goal, ram: 32 })
  assert.equal(capped.excluded.length, 3)
  assert.ok(capped.excluded.every((r) => r.ram <= 32))
  const hard = plan({ ...goal, clip: 15, gpu: '4060l' })
  assert.equal(hard.total, 0)
  assert.deepEqual(ids(hard.excluded), ['h3lab-long-oom'])
  assert.deepEqual(plan({ ...goal, clip: 15, ram: 16, gpu: '4060l' }).excluded, [])
})
