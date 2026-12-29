import { empty, gpus, runs, search } from './core.ts'
import type { Filters, Run } from './core.ts'

export const goal: Filters = { ...empty, clip: 10, budget: 15 }
export const targets: [string, string, Filters][] = [
  ['10s clip', '10 秒成片', goal],
  ['5s preview', '5 秒预览', { ...empty, clip: 5, budget: 5 }],
  ['Portrait', '竖屏', { ...empty, orientation: 'portrait', clip: 5, budget: 15 }],
  ['4K', '4K', { ...empty, pixels: 2160, clip: 5, budget: 20 }],
]

export type TimedRun = Run & { time: number; outcome: 'ok' }
export interface DeviceChoice {
  gpu: string
  fastest: TimedRun
  results: TimedRun[]
}
const within = (r: TimedRun, minutes: number) => !minutes || r.time <= minutes * 60
const byTime = (a: DeviceChoice, b: DeviceChoice) =>
  a.fastest.time - b.fastest.time || a.gpu.localeCompare(b.gpu)
const byMemory = (a: DeviceChoice, b: DeviceChoice) =>
  (gpus[a.gpu][1] ?? Infinity) - (gpus[b.gpu][1] ?? Infinity) || byTime(a, b)

// Ignore the deadline only. Clip length, reported host RAM, samples, format,
// runtime and every other requirement stay fixed across the entire chart.
export function plan(f: Filters, sort: 'target' | 'time' = 'target', pool = runs) {
  const groups = new Map<string, TimedRun[]>()
  const excluded: Run[] = []
  for (const { run, flag } of search({ ...f, budget: 0 }, 'time', pool)) {
    // Failed attempts retain the requested length. Neither spent time nor an
    // untimed completion qualifies as a duration for the budget curve.
    if (run.outcome !== 'ok' || !run.time) {
      if (f.clip && (!run.clip || run.clip < f.clip)) continue
      if (f.ram && (!run.ram || run.ram > f.ram)) continue
      excluded.push(run)
      continue
    }
    if (flag !== 'fit') continue
    const group = groups.get(run.gpu) || []
    group.push(run as TimedRun)
    groups.set(run.gpu, group)
  }
  const matched: DeviceChoice[] = []
  const beyond: DeviceChoice[] = []
  for (const [gpu, records] of groups) {
    const fastest = records[0]
    if (within(fastest, f.budget)) {
      matched.push({ gpu, fastest, results: records.filter((r) => within(r, f.budget)) })
    } else {
      beyond.push({ gpu, fastest, results: records })
    }
  }
  const count = (minutes: number) =>
    [...groups.values()].filter(([best]) => within(best, minutes)).length
  // Each bar stands for a specific limit. No interpolation between measured times.
  const limits = [2, 5, 10, 15, 30, 60]
  if (f.budget > 0 && Number.isInteger(f.budget) && !limits.includes(f.budget)) {
    limits.push(f.budget)
    limits.sort((a, b) => a - b)
  }
  const bars = [...limits, 0].map((minutes) => ({ minutes, count: count(minutes) }))
  beyond.sort(byTime)
  const firstExtra = beyond[0]?.fastest
  const minute = firstExtra ? Math.ceil(firstExtra.time / 60) : 0
  const next =
    minute && minute <= 1440 ? { minute, additional: count(minute) - matched.length } : undefined
  // This limit keeps at least one observed run per matched device. It can
  // remove slower workflows on those same devices.
  const minimum = Math.ceil(matched.reduce((n, g) => Math.max(n, g.fastest.time), 0) / 60)
  const tighter =
    minimum > 0 && minimum <= 1440 && (!f.budget || minimum < f.budget) ? minimum : undefined
  return {
    matched: matched.sort(sort === 'time' ? byTime : byMemory),
    beyond,
    bars,
    excluded,
    next,
    tighter,
    total: groups.size,
  }
}
