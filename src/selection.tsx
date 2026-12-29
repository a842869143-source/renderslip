import { asSelection, maxSelection } from './comparisons.ts'
import type { Selection } from './comparisons.ts'
import { familyTitle, gpus, timeLabel, vramOf } from './core.ts'
import type { Run } from './core.ts'
import { recordsCSV } from './csv.ts'
import { saveBlob } from './art.ts'
import { I, useText } from './ui.tsx'

export interface Picker {
  marked: Run[]
  mark: (r: Run) => void
}

export function Mark({ r, marked, mark }: { r: Run } & Picker) {
  const { t } = useText()
  const on = marked.includes(r)
  const full = !on && marked.length >= maxSelection
  return (
    <label
      class={'mark' + (full ? ' at-limit' : '')}
      title={
        full
          ? t('Remove a selection to add another run', '已选满，请先移除一条')
          : t('Select 2–4 runs to compare', '勾选 2 至 4 条记录进行对比')
      }
    >
      <input
        type="checkbox"
        checked={on}
        disabled={full}
        aria-label={t('Compare ', '对比 ') + r.id}
        onChange={() => mark(r)}
      />
    </label>
  )
}

export function SelectionBar({
  marked,
  mark,
  clear,
  compare,
}: Picker & {
  clear: () => void
  compare: (group: Selection) => void
}) {
  const { lang, t } = useText()
  const group = asSelection(marked)
  const full = marked.length === maxSelection
  if (!marked.length) return null
  return (
    <div class="compare-bar">
      <div
        class="compare-inner"
        role="region"
        aria-label={t('Selected for comparison', '已选对比记录')}
      >
        <button
          class="icon-btn"
          title={t('Clear comparison', '清空对比')}
          aria-label={t('Clear comparison', '清空对比')}
          onClick={clear}
        >
          <I name="x" size={18} />
        </button>
        <span class="select-count" aria-live="polite">
          {marked.length === 1
            ? t('Pick one more', '再选一条')
            : full
              ? t('4 of 4 selected', '已选满 4 条')
              : t(marked.length + ' of 4 selected', '已选 ' + marked.length + ' / 4 条')}
        </span>
        <div class="selection">
          {marked.map((r, i) => {
            const title = [
              gpus[r.gpu][0],
              vramOf(r.gpu, lang),
              familyTitle(r),
              timeLabel(r, lang),
              r.id,
            ].join(' / ')
            return (
              <button
                key={r.id}
                title={title}
                aria-label={t('Remove ', '移除 ') + 'ABCD'[i] + ' ' + r.id}
                onClick={() => mark(r)}
              >
                <b>{'ABCD'[i]}</b>
                <span>{r.id}</span>
                <I name="x" size={13} />
              </button>
            )
          })}
        </div>
        <button class="btn primary" disabled={!group} onClick={() => group && compare(group)}>
          <I name="compare" size={16} />
          {t('Compare', '对比')}
        </button>
      </div>
    </div>
  )
}

export function ExportCSV({
  rows,
  scope,
}: {
  rows: Run[]
  scope: 'comparison' | 'filtered' | 'gpus'
}) {
  const { lang, t } = useText()
  const title = t(
    'Export CSV (' + rows.length + ' public runs)',
    '导出 CSV（' + rows.length + ' 条公开记录）',
  )
  return (
    <button
      class="text-btn csv"
      disabled={!rows.length}
      title={title}
      aria-label={title}
      onClick={() =>
        saveBlob(
          new Blob([recordsCSV(rows, lang)], { type: 'text/csv;charset=utf-8' }),
          'renderslip-' + scope + '-' + rows.length + '.csv',
        )
      }
    >
      <I name="sheet" size={16} />
      {t('Export CSV', '导出 CSV')}
    </button>
  )
}
