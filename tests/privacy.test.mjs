import test from 'node:test'
import assert from 'node:assert/strict'
import { parseFile, fileLimit } from '../src/import.ts'
import {
  blank,
  fromRun,
  encodeSlip,
  decodeSlip,
  personalURL,
  toPersonal,
  issueURL,
  jsonSlip,
  validate,
} from '../src/receipt.ts'
import { runIndex } from '../src/core.ts'

const privateText = 'NEVER_SERIALIZE_ME'
const valid = { ...fromRun(runIndex.get('h3lab-draft')), seconds: 672.9, mode: 'INT8 + LoRA' }
const job = (end = 'execution_success', cached = ['4']) => ({
  prompt: [
    1,
    privateText,
    {
      1: { class_type: 'EmptyHunyuanLatentVideo', inputs: { width: 832, height: 480, length: 81 } },
      2: { class_type: 'KSampler', inputs: { steps: 8, seed: 1234567890 } },
      3: { class_type: 'CreateVideo', inputs: { fps: 16 } },
      4: { class_type: 'CLIPTextEncode', inputs: { text: privateText } },
    },
    { client_id: privateText },
  ],
  outputs: { images: [{ filename: privateText }] },
  status: {
    messages: [
      ['execution_start', { timestamp: 500, prompt_id: privateText }],
      ['execution_cached', { nodes: cached }],
      [
        end,
        {
          timestamp: 315050,
          prompt_id: privateText,
          exception_type: 'torch.OutOfMemoryError',
          traceback: [privateText],
        },
      ],
    ],
  },
})
const parse = (o) => parseFile(JSON.stringify(o))
test('local history only yields numbers and categories, never prompts, seeds, user paths or IDs', () => {
  const [imp] = parse({ [privateText]: job() })
  assert.equal(imp.values.seconds, 314.55)
  assert.equal(imp.values.load, 'unknown')
  assert.equal(imp.values.clip, 5.063)
  assert.equal(imp.values.steps, 8)
  assert.equal(imp.unconfirmed, true)
  assert.equal(imp.cached, 1)
  assert.ok(!JSON.stringify(imp).includes(privateText))
  assert.ok(!JSON.stringify(imp).includes('1234567890'))
})

test('self reports accept only a known model variant from the selected family', () => {
  assert.throws(() => encodeSlip({ ...valid, edition: privateText }))
  assert.throws(() => encodeSlip({ ...valid, edition: 'LTX-2.5' }))
  assert.equal(decodeSlip(encodeSlip({ ...valid, edition: 'pi-H3 1.0' })).edition, 'pi-H3 1.0')
})
test('failed, interrupted and fully cached histories cannot turn into short completions', () => {
  const all = parse({
    a: job('execution_error'),
    b: job('execution_interrupted'),
    c: job('execution_success', ['2']),
  })
  assert.equal(all[0].noSampling, true)
  assert.equal(all[0].values.seconds, 0)
  assert.equal(all[1].values.outcome, 'cancelled')
  assert.equal(all[2].values.outcome, 'oom')
  const errored = job('execution_error')
  errored.status.messages[2][1].exception_type = 'RuntimeError'
  assert.equal(parse(errored)[0].values.outcome, 'failed')
  const r = toPersonal({ ...valid, ...all[2].values })
  assert.equal(r.time, undefined)
  assert.equal(r.spent, 314.55)
  const mixed = job()
  mixed.status.messages[0][1].prompt_id = 'other'
  assert.throws(() => parse(mixed))
})
test('the Comfy-Org benchmark adapter ignores startup arguments and does not sum arbitrary sampler stages', () => {
  const data = {
    device_info: {
      name: 'cuda:0 NVIDIA GeForce RTX 4060 Laptop GPU : cudaMallocAsync',
      total_vram: 8188,
    },
    startup_args: { key: privateText },
    sampling_data: [{ steps: 6 }],
    benchmark_data: { execution_elapsed_time: 312.56789 },
  }
  const [i] = parse(data)
  assert.equal(i.values.gpu, '4060l')
  assert.equal(i.values.seconds, 312.568)
  assert.equal(i.values.steps, 6)
  assert.ok(!JSON.stringify(i).includes(privateText))
  assert.equal(parse({ ...data, sampling_data: [] })[0].values.seconds, 0)
  assert.equal(parse({ ...data, sampling_data: [{ steps: 5 }, { steps: 8 }] })[0].values.steps, 0)
  assert.equal(parse({ ...data, device_info: { name: privateText } })[0].values.gpu, '')
})
test('only bounded fields can appear in a personal slip, URL, export or issue', () => {
  const withExtras = { ...valid, metadata: privateText, localPath: privateText }
  const clean = encodeSlip(withExtras)
  assert.ok(!clean.includes(privateText))
  assert.deepEqual(decodeSlip('#' + clean), valid)
  assert.deepEqual(parseFile(jsonSlip(withExtras))[0].values, valid)
  assert.equal(new URL(personalURL(withExtras, 'zh')).hash, '#' + clean)
  assert.ok(!issueURL(withExtras).includes(privateText))
  assert.equal(new URL(issueURL(valid)).pathname, '/a842869143-source/renderslip/issues/new')
  assert.equal(decodeSlip(clean.replace('4060l', 'toString')), null)
  assert.equal(decodeSlip(clean.replace('h3lab-draft', '%E0%A4')), null)
  assert.equal(decodeSlip('s1=' + 'X'.repeat(900)), null)
  assert.ok(validate(blank).includes('seconds'))
  for (const [key, x] of Object.entries({
    ram: Infinity,
    steps: -4,
    width: 1.1,
    seconds: NaN,
    peak: 1500,
    fps: '88',
    family: 'toString',
    mode: privateText,
    task: '__proto__',
    base: 'https://example.org',
    gpu: '5070cap',
    engine: privateText,
    timing: privateText,
  })) {
    assert.throws(() => encodeSlip({ ...valid, [key]: x }), key)
    assert.throws(() => issueURL({ ...valid, [key]: x }), key)
  }
})
test('corrupt input, unsupported graphs and oversized exports fail closed', () => {
  for (const t of ['{bad', 'null', '[]', '{}', '{"nodes":[]}', '0'.repeat(fileLimit + 1)])
    assert.throws(() => parseFile(t))
})
