import { duration, familyTitle, gpus, loadNames, pick, timeLabel } from './core.ts'
import type { Run } from './core.ts'
import type { Pair, Selection } from './comparisons.ts'
import { useText } from './ui.tsx'

// The cut between the two sets of marks is the earlier of the deadline and
// the completion. No extrapolation, and no scale for an unfinished run.
export function TimeRuler({ seconds, minutes }: { seconds: number; minutes: number }) {
  const { t, lang } = useText()
  const target = minutes * 60
  const delta = +(target - seconds).toFixed(4)
  const at = Math.min(seconds, target) / Math.max(seconds, target)
  return (
    <div class={'budget' + (delta < 0 ? ' late' : '')}>
      <div class="scale" aria-hidden="true">
        <svg viewBox="0 0 300 24" width="100%" height="24" preserveAspectRatio="none">
          {Array.from({ length: 61 }, (_, i) => (
            <path
              key={i}
              class={i / 60 <= at ? 'used' : 'rest'}
              stroke-width={i % 5 === 0 ? 2.5 : 2}
              d={'M' + (1.5 + i * 4.95) + ' 23V' + (i % 5 === 0 ? 5 : 11)}
            />
          ))}
        </svg>
        <i style={{ left: 0.5 + at * 99 + '%' }} />
      </div>
      <p>
        <span>
          {t('Budget ', '预算 ')}
          {minutes}
          {t(' min', ' 分钟')}
        </span>
        <b>
          {delta === 0
            ? t('On budget', '刚好用完预算')
            : delta < 0
              ? t('Over by ', '超出 ')
              : t('Remaining ', '剩余 ')}
          {delta !== 0 && duration(Math.abs(delta), lang)}
        </b>
      </p>
    </div>
  )
}

// Distinguish the settings without assigning the time difference to a
// particular parameter. The two links and full fields stay in the table.
export function PairTiming({ pair, compact = false }: { pair: Pair; compact?: boolean }) {
  const { lang, t } = useText()
  const [a, b] = pair
  const times = pair.map((r) => (r.outcome === 'ok' ? (r.time ?? 0) : 0))
  const comparable = times.every((time) => time > 0)
  const longest = comparable ? Math.max(...times) : 0
  const difference = +Math.abs(times[0] - times[1]).toFixed(4)
  const name = (r: Run) => {
    if (a.gpu !== b.gpu && gpus[a.gpu][0] !== gpus[b.gpu][0]) return gpus[r.gpu][0]
    if (familyTitle(a) !== familyTitle(b)) return familyTitle(r)
    if (a.steps && b.steps && a.steps !== b.steps)
      return r.steps + t(r.steps === 1 ? ' step' : ' steps', ' 步')
    if (a.load !== b.load) return pick(lang, loadNames[r.load])
    return r.id
  }
  return (
    <span class={'pair-timing' + (compact ? ' compact' : '')}>
      {!compact && comparable && (
        <span class="gap-label">
          {t('Render time', '生成用时')}
          <span>
            {difference
              ? t('Difference of ', '相差 ') + duration(difference, lang)
              : t('Same recorded time', '记录用时相同')}
          </span>
        </span>
      )}
      {pair.map((r, index) => (
        <span key={r.id} class="pair-line">
          <span class="run-name" title={r.id}>
            {name(r)}
          </span>
          {longest > 0 && (
            <span class="pair-track" aria-hidden="true">
              <span style={{ width: (times[index] / longest) * 100 + '%' }} />
            </span>
          )}
          <strong class={r.outcome !== 'ok' ? 'red' : ''}>{timeLabel(r, lang)}</strong>
        </span>
      ))}
    </span>
  )
}

export function GroupTiming({
  group,
  reference,
  setReference,
}: {
  group: Selection
  reference: number
  setReference: (index: number) => void
}) {
  const { t, lang } = useText()
  if (group.length === 2) return <PairTiming pair={group} />
  const timed = group.filter((r) => r.outcome === 'ok' && r.time)
  const longest = timed.length >= 2 ? Math.max(...timed.map((r) => r.time!)) : 0
  return (
    <section class="group-timing" aria-label={t('Reported times', '实测用时')}>
      <div class="reference-label">
        <b>{t('Reference ', '参照记录 ') + 'ABCD'[reference]}</b>
        <span>
          {t('Select a run to highlight differences from it.', '点选记录切换参照，表格标出差异。')}
        </span>
      </div>
      {group.map((r, i) => (
        <button
          type="button"
          key={r.id}
          class="group-time"
          aria-pressed={i === reference}
          title={t('Use as reference', '设为参照')}
          onClick={() => setReference(i)}
        >
          <span class="run-letter">{'ABCD'[i]}</span>
          <span class="group-machine">
            <b>{gpus[r.gpu][0]}</b>
            <small>
              {familyTitle(r)}
              {r.steps ? ' · ' + r.steps + t(r.steps === 1 ? ' step' : ' steps', ' 步') : ''}
              {r.clip
                ? ' · ' + (r.outcome === 'ok' ? '' : t('target ', '目标 ')) + r.clip + t('s', ' 秒')
                : ''}
            </small>
          </span>
          {longest > 0 && r.outcome === 'ok' && r.time ? (
            <span class="group-track" aria-hidden="true">
              <span style={{ width: (r.time / longest) * 100 + '%' }} />
            </span>
          ) : null}
          <strong class={r.outcome !== 'ok' ? 'red' : ''}>{timeLabel(r, lang)}</strong>
        </button>
      ))}
    </section>
  )
}
