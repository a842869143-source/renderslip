import test from 'node:test'
import assert from 'node:assert/strict'
import {
  runs,
  runIndex,
  notes,
  gpus,
  families,
  sources,
  taskNames,
  outcomeNames,
  loadNames,
  basisNames,
  refLink,
  workflowLink,
  devices,
  search,
  empty,
  initial,
  flags,
  presets,
  queryFor,
  readQuery,
  duration,
} from '../src/core.ts'

const get = (id) => runIndex.get(id)

test('the catalogue has unique stable keys, bilingual context and cited facts', () => {
  assert.equal(runIndex.size, runs.length)
  assert.ok(runs.length >= 140)
  for (const [name, d] of Object.entries(gpus)) {
    assert.match(name, /^[a-z0-9-]+$/)
    assert.ok(d[0] && (d[1] > 0 || ['cap', 'shared'].includes(d[2])))
  }
  for (const r of runs) {
    const ctx = r.id
    assert.match(ctx, /^[a-z0-9-]{2,38}$/)
    for (const [k, values] of Object.entries({
      gpu: gpus,
      src: sources,
      note: notes,
      family: families,
      task: taskNames,
      outcome: outcomeNames,
      load: loadNames,
      basis: basisNames,
    })) {
      assert.ok(Object.hasOwn(values, r[k]), ctx + ' ' + k)
    }
    assert.equal(notes[r.note].length, 2)
    assert.ok(r.anchor?.length && r.engine?.length && r.variant?.length, ctx)
    assert.equal(!!r.width, !!r.height, ctx)
    for (const key of ['width', 'height', 'clip', 'ram', 'fps', 'frames', 'time', 'spent', 'steps'])
      if (key in r) assert.ok(Number.isFinite(r[key]) && r[key] > 0, ctx + ' ' + key)
    assert.equal(!!r.time, r.basis !== 'none', ctx)
    if (r.minutes) assert.equal(Math.round(60 * r.minutes), r.time ?? r.spent, ctx)
    if (r.outcome !== 'ok') assert.ok(!r.time && !r.sample, ctx)
    if (r.outcome === 'ok') assert.equal(r.spent, undefined, ctx)
    if (r.repeats) assert.ok(r.basis === 'mean' && r.range[0] <= r.time && r.range[1] >= r.time, ctx)
    if (r.frames && r.clip && r.fps) assert.ok(Math.abs(r.clip - r.frames / r.fps) < 0.5, ctx)
    if (sources[r.src].repo) {
      assert.match(sources[r.src].sha, /^[a-f0-9]{40}$/)
      assert.ok(Number.isInteger(r.line) && r.line > 0, ctx)
      assert.match(
        refLink(r),
        /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/blob\/[a-f0-9]{40}\/.+#L\d+$/,
      )
    }
    for (const url of [refLink(r), workflowLink(r), r.sample && refLink(r, r.sample)].filter(
      Boolean,
    )) {
      const link = new URL(url)
      assert.ok(
        link.protocol === 'https:' &&
          ['github.com', 'note.com', 'www.genvidkit.com'].includes(link.host),
      )
      assert.ok(!link.username && !link.password && !link.search)
    }
  }
  for (const k of Object.keys(sources))
    assert.ok(
      runs.some((r) => r.src === k),
      k,
    )
})

test('nearby settings cite real positive rows and change only one limit', async () => {
  const { alternatives } = await import('../src/core.ts')
  const question = { ...initial, budget: 10 }
  const paths = alternatives(question)
  assert.deepEqual(
    paths.map((r) => [r.change, r.target, r.run.id]),
    [
      ['budget', 11, 'h3lab-draft'],
      ['clip', 5.17, 'h3lab-short'],
    ],
  )
  for (const x of paths)
    assert.deepEqual(flags(x.run, { ...question, [x.change]: x.target }), ['fit'])
  assert.equal(alternatives(initial).length, 0)
  assert.equal(alternatives({ ...question, gpu: 'vram-8' }).length, 0)
  assert.equal(alternatives({ ...question, ram: 16, clip: 20 }).length, 0)
})
test('the example separates an overrun, a shorter clip, an untimed success, a stall and an OOM', () => {
  const results = search(initial)
  assert.deepEqual(
    results.filter((a) => a.flag === 'fit').map((a) => a.run.id),
    ['h3lab-draft'],
  )
  assert.equal(get('h3lab-draft').time, 650.96)
  assert.deepEqual(flags(get('h3lab-final'), initial), ['over'])
  assert.deepEqual(flags(get('h3lab-short-probe'), initial), ['short', 'unknown'])
  assert.deepEqual(flags(get('h3lab-probe'), initial), ['unknown'])
  assert.equal(get('h3lab-long-stall').outcome, 'stall')
  assert.equal(get('h3lab-long-oom').outcome, 'oom')
  assert.equal(duration(650.96, 'en'), '10m 51s')
  assert.equal(duration(3599.9, 'zh'), '1 小时')
  assert.deepEqual(flags(get('h3lab-draft'), { ...initial, budget: 10.849 }), ['over'])
  assert.deepEqual(flags(get('h3lab-draft'), { ...initial, budget: 10.85 }), ['fit'])
})
test('unknown RAM, capped VRAM and shared memory stay distinct', () => {
  assert.ok(search({ ...empty, gpu: 'vram-8' }).every((s) => ['4060l', '3050'].includes(s.run.gpu)))
  assert.ok(!search({ ...empty, gpu: 'vram-12' }).some((s) => s.run.gpu === '140t'))
  assert.ok(search({ ...initial, ram: 16 }).every((s) => s.flag !== 'fit'))
  assert.ok(search({ ...empty, gpu: '3060', ram: 32 }).every((s) => s.flag !== 'fit'))
  assert.deepEqual(flags(get('pi-s2'), { ...empty, ram: 16 }), ['unknown'])
  assert.ok(!search({ ...empty, clip: 1 }).some((s) => s.flag === 'fit' && s.run.gpu === '3090'))
})
test('specific corrections beat titles, filenames and default settings', () => {
  assert.equal(get('play-metro').steps, 4)
  assert.equal(get('play-base').height, 352)
  assert.equal(get('low8-544').repeats, 6)
  assert.equal(get('low8-544').load, 'warm')
  assert.equal(get('rw-35').width, 1920)
  assert.equal(get('rw-11').spent, 246)
  assert.equal(get('rw-11').outcome, 'failed')
  assert.equal(get('rw-11').time, undefined)
  assert.ok(search({ ...empty, engine: 'comfy' }).every((s) => s.run.engine !== 'ltx-pipelines'))
  assert.ok(
    search({ ...empty, pixels: 720, orientation: 'portrait' }).every(
      (s) => s.run.width >= 720 && s.run.height > s.run.width,
    ),
  )
  assert.equal(search({ ...empty, model: 'ltx', task: 'i2v', load: 'cold', gpu: '4070' }).length, 1)
})
test('full searches can be shared and arbitrary values do not become state', () => {
  for (const f of [
    empty,
    initial,
    ...presets.map((p) => p[1]),
    {
      ...initial,
      gpu: 'vram-8',
      engine: 'comfy',
      orientation: 'portrait',
      pixels: 480,
      task: 'ref',
      examples: true,
      load: 'warm',
      budget: 4.25,
    },
  ])
    assert.deepEqual(readQuery(queryFor(f)), f)
  assert.deepEqual(
    readQuery(
      new URLSearchParams(
        'gpu=__proto__&ram=Infinity&clip=1e3&budget=-6&model=toString&task=__proto__&examples=<script>',
      ),
    ),
    empty,
  )
  assert.ok(devices.every((id) => search({ ...empty, gpu: id }).length))
  for (const id of devices)
    for (const p of presets) {
      const f = { ...p[1], gpu: id }
      for (const { run, flag } of search(f))
        if (flag === 'fit') {
          assert.ok(
            run.time && run.outcome === 'ok' && run.clip >= f.clip && run.time <= 60 * f.budget,
          )
          if (f.ram) assert.ok(run.ram <= f.ram)
        }
    }
})
