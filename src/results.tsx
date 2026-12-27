import { useEffect, useState } from 'preact/hooks'
import {
  alternatives,
  authorOf,
  basisNames,
  clipLabel,
  duration,
  familyTitle,
  flagNames,
  gpus,
  loadNames,
  missing,
  notes,
  pick,
  ramOf,
  refLink,
  sizeOf,
  taskNames,
  timeLabel,
  unknown,
  variantTitle,
  vramOf,
  workflowLink,
} from './core.ts'
import type { Run, Filters, Sort, Scored } from './core.ts'
import { I, Out, useText } from './ui.tsx'
import { TimeRuler } from './timing.tsx'
import { Hardware } from './detail.tsx'
import type { Open } from './detail.tsx'
import { fromRun } from './receipt.ts'

export type Category = 'all' | 'fit' | 'failed' | 'other'
export const subset = (all: Scored[], tab: Category) =>
  tab === 'all'
    ? all
    : all.filter((v) => (tab === 'other' ? !['fit', 'failed'].includes(v.flag) : v.flag === tab))
export function Fallbacks({ f, apply }: { f: Filters; apply: (v: Filters, id: string) => void }) {
  const { t } = useText()
  const paths = alternatives(f)
  if (!paths.length) return null
  return (
    <div class="fallbacks">
      <div class="fallback-title">
        {t('Tested options if you change one limit', '只改一项，就有实测先例')}
      </div>
      <div class="actions">
        {paths.map(({ run, change, target }) => {
          const label = {
            budget: t('Allow ' + target + ' min', '等候上限改为 ' + target + ' 分钟'),
            clip: t('Try ' + target + 's clips', '时长改为 ' + target + ' 秒'),
            pixels: t('Try ' + target + ' px', '短边改为 ' + target + ' px'),
            ram: t('View ' + target + ' GB hosts', '查看 ' + target + ' GB 主存的机器'),
          }[change]
          return (
            <button
              key={change}
              class="btn"
              onClick={() => apply({ ...f, [change]: target }, run.id)}
            >
              {label}
              <I name="right" size={14} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
export function Heading({
  items,
  filters,
  lib,
}: {
  items: Scored[]
  filters: Filters
  lib: boolean
}) {
  const { lang, t } = useText()
  const fits = items.filter((i) => i.flag === 'fit'),
    f = filters
  const count = fits.length
  const positive = count > 0
  const selectedLimit = f.ram > 0 || f.clip > 0 || f.budget > 0
  const group = f.gpu === 'all' || f.gpu.startsWith('vram-')
  const title = lib
    ? t(
        items.length + ' public record' + (items.length === 1 ? '' : 's'),
        items.length + ' 条公开记录',
      )
    : positive
      ? selectedLimit
        ? t(
            count + (count === 1 ? ' run meets' : ' runs meet') + ' your targets',
            count + ' 条实测符合目标',
          )
        : t(
            count + (count === 1 ? ' timed completion' : ' timed completions'),
            count + ' 条有计时的成功记录',
          )
      : items.length
        ? t('No confirmed match', '暂未找到达标实测')
        : t('No records for these filters', '当前筛选下没有记录')
  const headline = () => {
    if (lib)
      return t(
        'Measurements are per setup. Some rows summarize repeated runs.',
        '数值对应各自测试环境，部分条目汇总了多次测试。',
      )
    if (!items.length)
      return t('Try another model or clear the filters.', '可以更换模型或清除附加筛选。')
    if (!positive) {
      const over = items.find((s) => s.flags.length === 1 && s.flag === 'over')
      if (over)
        return (
          t('One run met all other limits in ', '一条实测用时 ') +
          duration(over.run.time, lang) +
          t('.', '，其他条件均符合。')
        )
      return t(
        'A gap in the data does not mean this GPU cannot run it.',
        '数据不足不代表这张卡跑不了。',
      )
    }
    if (group)
      return t(
        'These results span different machines. Select a GPU for a closer match.',
        '结果可能来自不同机器，选择具体显卡可以缩小范围。',
      )
    return ''
  }
  const helper = headline()
  return (
    <div class="outcome-heading" aria-live="polite" aria-atomic="true">
      <h2 id="results-title">{title}</h2>
      {helper && <p>{helper}</p>}
    </div>
  )
}

function Measure({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\d+(?:\.\d+)?)/).map((part, i) => (i % 2 ? part : <span key={i}>{part}</span>))}
    </>
  )
}

export function Slip({
  selected,
  filters,
  open,
  compare,
  other,
}: {
  selected: Scored
  filters: Filters
  open: Open
  compare: (r: Run) => void
  other: Run | undefined
}) {
  const { t, lang } = useText(),
    r = selected.run
  const status = selected.flag,
    ok = r.outcome === 'ok'
  const openDetails = () => open({ type: 'detail', run: r })
  const mark =
    ok && r.time
      ? r.basis === 'mean'
        ? t('Mean render time', '平均生成用时')
        : t('Render time', '生成用时')
      : ok
        ? t('Time not reported', '作者没有计时')
        : t('Reported outcome', '实测结果')
  const info = [
    [t('Workflow', '工作流'), familyTitle(r)],
    [t('Input', '输入'), pick(lang, taskNames[r.task])],
    [ok ? t('Output', '画面尺寸') : t('Target', '目标尺寸'), sizeOf(r)],
    [
      t('Sampling', '采样'),
      r.steps ? r.steps + t(r.steps === 1 ? ' step' : ' steps', ' 步') : unknown,
    ],
    [t('System RAM', '系统内存'), ramOf(r)],
    [t('Model load', '模型加载'), pick(lang, loadNames[r.load])],
  ]
  return (
    <aside class="ticket" aria-label={t('Selected result', '选中的实测结果')}>
      <div class="ticket-band">
        <div>
          <I name="ticket" size={20} />
          {t('Run slip', '实测小票')}
        </div>
        <button class="tiny" onClick={() => open({ type: 'share', run: r })}>
          <I name="share" size={15} />
          {t('Share slip', '分享小票')}
        </button>
      </div>
      <div class="ticket-body">
        <h3>
          <Hardware r={r} />
        </h3>
        <div class="pair-stats">
          <div>
            <span>{mark}</span>
            {ok && r.time ? (
              <strong>
                <Measure text={timeLabel(r, lang)} />
              </strong>
            ) : (
              <strong class={ok ? 'untimed' : 'red'}>{timeLabel(r, lang)}</strong>
            )}
          </div>
          <div>
            <span>{ok ? t('Clip length', '成片时长') : t('Target clip', '目标时长')}</span>
            <strong>
              <Measure text={clipLabel(r, lang)} />
            </strong>
          </div>
        </div>
        {ok && !!r.time && filters.budget > 0 && (
          <TimeRuler seconds={r.time} minutes={filters.budget} />
        )}
        {!ok && <p class="incident">{pick(lang, notes[r.note])}</p>}
        {selected.flags.includes('unknown') && (
          <p class="incident">
            {t('Missing ', '缺少')}
            {missing(r, filters, lang)}
          </p>
        )}
        {status === 'ram' && (
          <p class="incident">
            {t('This host has more RAM than your limit.', '测试机内存高于你选择的上限。')}
          </p>
        )}
        <dl class="specs">
          {info.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        {r.range && (
          <p class="small">
            {t('Mean of ', '均值来自 ')}
            {r.repeats}
            {t(' runs, range ', ' 次测试，范围 ')}
            {r.range.join(' – ')} s
          </p>
        )}
        <div class="origin">
          <Out href={refLink(r)}>
            <I name="book" size={16} />
            {authorOf(r)}
          </Out>
          {r.sample && (
            <Out href={refLink(r, r.sample)}>
              <I name="play" size={14} />
              {t('Sample', '样片')}
            </Out>
          )}
        </div>
      </div>
      <div class="ticket-foot">
        <div class="ticket-ctas">
          <button class="btn primary" onClick={openDetails}>
            {t('View settings', '查看参数')}
            <I name="right" size={14} />
          </button>
          <button class="btn" onClick={() => open({ type: 'share', run: r })}>
            <I name="download" size={16} />
            {t('Export', '导出')}
          </button>
        </div>
        <div class="ticket-quick">
          {workflowLink(r) ? (
            <Out href={workflowLink(r)}>
              {r.example && /\.(py|ps1)$/.test(r.example)
                ? t('Script', '脚本')
                : r.src === 'genkit'
                  ? t('Guide', '教程')
                  : t('Example workflow', '工作流示例')}
            </Out>
          ) : (
            <button class="text-btn" onClick={() => open({ type: 'create', d: fromRun(r) })}>
              {t('Log a retest', '记录复测')}
            </button>
          )}
          {other && (
            <button class="text-btn" onClick={() => compare(other)}>
              <I name="compare" size={15} />
              {t('Compare', '对比两条')}
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}
export function Table({
  items,
  category,
  setCategory,
  sort,
  setSort,
  selected,
  select,
  filters,
  marked,
  mark,
}: {
  items: Scored[]
  category: Category
  setCategory: (v: Category) => void
  sort: Sort
  setSort: (v: Sort) => void
  selected?: Scored
  select: (v: Run) => void
  filters: Filters
  marked: Run[]
  mark: (v: Run) => void
}) {
  const { lang, t } = useText()
  const [limit, setLimit] = useState(12)
  const rows = subset(items, category)
  const f = filters
  useEffect(() => {
    setLimit(12)
  }, [items, category])
  const limits = !!(f.clip || f.ram || f.budget)
  const tabs: [Category, string][] = [
    ['all', t('All', '全部')],
    ['fit', limits ? t('Matched', '达标') : t('Timed', '已计时')],
    ['other', limits ? t('Other', '其他') : t('Untimed', '未计时')],
    ['failed', t('Failed', '失败')],
  ]
  const multiple = f.gpu === 'all' || f.gpu.startsWith('vram-')
  // Opening a shared selection should also reveal it below the first page.
  const shown = Math.max(limit, selected ? rows.indexOf(selected) + 1 : 0)
  const visible = rows.slice(0, shown)
  // The scale stays fixed as the list expands and tabs change.
  const longest = Math.max(0, ...items.map(({ run: r }) => (r.outcome === 'ok' ? (r.time ?? 0) : 0)))
  return (
    <div class="results-body">
      <div class="results-tools">
        <div class="tabs">
          {tabs.map(([key, title]) => {
            const count = subset(items, key).length
            if (!count && category !== key) return null
            return (
              <button
                key={key}
                data-tab={key}
                aria-pressed={category === key}
                onClick={() => setCategory(key)}
              >
                {title}
                <span>{count}</span>
              </button>
            )
          })}
        </div>
        <label class="sort" title={t('Sort results', '结果排序')}>
          <I name="sort" size={16} />
          <select
            value={sort}
            name="sort"
            aria-label={t('Sort results', '结果排序')}
            onChange={(e) => setSort(e.currentTarget.value as Sort)}
          >
            <option value="target">{t('Best match', '匹配优先')}</option>
            <option value="time">{t('Fastest', '用时最短')}</option>
            <option value="length">{t('Longest clip', '时长最长')}</option>
            <option value="pixels">{t('Largest size', '短边最大')}</option>
          </select>
          <I name="chevron" size={14} />
        </label>
      </div>
      <div class="records">
        <div class="row header-row" aria-hidden="true">
          <span>
            <I name="compare" size={15} />
          </span>
          <span>{multiple ? t('GPU / Model', '显卡 / 模型') : t('Workflow', '工作流')}</span>
          <span>{t('Clip / Size', '时长 / 尺寸')}</span>
          <span>{t('Render time', '生成用时')}</span>
          <span>{t('Result', '结果')}</span>
          <span />
        </div>
        {visible.map(({ run: r, flag, flags }) => {
          const active = selected?.run.id === r.id,
            aModel = familyTitle(r),
            failed = r.outcome !== 'ok'
          const label = failed
            ? timeLabel(r, lang)
            : !limits && flag === 'fit'
              ? t('Completed', '已完成')
              : !limits && flag === 'unknown'
                ? t('Untimed', '无计时')
                : pick(lang, flagNames[flag])
          const on = marked.includes(r)
          const stepLabel = r.steps
            ? r.steps + t(r.steps === 1 ? ' step' : ' steps', ' 步')
            : pick(lang, taskNames[r.task])
          const name = multiple ? gpus[r.gpu][0] : aModel
          const variant = variantTitle(r)
          const differs = items.some(
            (item) =>
              item.run !== r &&
              item.run.gpu === r.gpu &&
              item.run.clip === r.clip &&
              item.run.steps === r.steps &&
              item.run.family === r.family &&
              item.run.task === r.task &&
              variantTitle(item.run) !== variant,
          )
          const secondary = differs
            ? variant
            : stepLabel + (r.steps ? ' · ' + pick(lang, taskNames[r.task]) : '')
          return (
            <div
              class={'record ' + (active ? 'active' : '')}
              key={r.id}
              data-id={r.id}
              data-status={flag}
            >
              <label class="mark" title={t('Select two to compare', '勾选两条记录进行对比')}>
                <input
                  type="checkbox"
                  checked={on}
                  aria-label={t('Compare ', '对比 ') + r.id}
                  onChange={() => mark(r)}
                />
              </label>
              <button class="row data-row" aria-pressed={active} onClick={() => select(r)}>
                <span class="model">
                  <b>{name}</b>
                  <small title={variantTitle(r)}>
                    {multiple ? aModel + ' · ' + vramOf(r.gpu, lang) : secondary}
                  </small>
                </span>
                <span class="clip">
                  <b>{clipLabel(r, lang)}</b>
                  <small>{sizeOf(r)}</small>
                </span>
                <span class="wall">
                  <b title={r.time ? duration(r.time, lang, true) : undefined}>
                    {failed ? unknown : timeLabel(r, lang)}
                  </b>
                  {r.time && !failed && multiple ? (
                    <small>{pick(lang, basisNames[r.basis])}</small>
                  ) : r.time && !failed ? (
                    <>
                      <span class="runtime-bar" aria-hidden="true">
                        <span style={{ width: (r.time / longest) * 100 + '%' }} />
                      </span>
                      <small class="sr-only">{duration(r.time, lang, true)}</small>
                      {r.basis === 'mean' && <small>{t('Mean of ', '样本 ') + r.repeats}</small>}
                    </>
                  ) : (
                    <small>
                      {failed && r.spent
                        ? duration(r.spent, lang) + t(' to stop', ' 后停止')
                        : !failed
                          ? t('Clip finished', '已成片')
                          : r.outcome === 'invalid'
                            ? t('Unusable', '不可用')
                            : t('No output', '未成片')}
                    </small>
                  )}
                </span>
                <span
                  class={'status ' + flag}
                  title={limits ? flags.map((x) => pick(lang, flagNames[x])).join(', ') : label}
                >
                  <I
                    name={
                      flag === 'fit'
                        ? 'done'
                        : failed
                          ? 'stop'
                          : flag === 'over'
                            ? 'clock'
                            : flag === 'ram'
                              ? 'ram'
                              : flag === 'unknown'
                                ? 'info'
                                : 'minus'
                    }
                    size={15}
                  />
                  {label}
                </span>
                <span class="row-more">
                  <I name="right" size={16} />
                </span>
              </button>
            </div>
          )
        })}
        {shown < rows.length && (
          <button class="load-more" onClick={() => setLimit(shown + 24)}>
            {t('Show more', '查看更多')} ({rows.length - shown})<I name="chevron" size={15} />
          </button>
        )}
      </div>
      {rows.length > 0 && (
        <div class="results-note">
          <I name="info" size={16} />
          <span>
            {multiple
              ? t(
                  'Timing methods can differ. Select two runs to compare the full settings.',
                  '计时方式可能不同。勾选两条记录，查看具体参数差异。',
                )
              : t(
                  'Bars show reported times on the same scale. Select two runs to compare settings.',
                  '横条按相同比例显示实测用时。勾选两条记录即可对比参数。',
                )}
          </span>
        </div>
      )}
    </div>
  )
}
