import { useMemo, useState } from 'preact/hooks'
import { plan, goal } from './budget.ts'
import type { Category } from './results.tsx'
import type { DeviceChoice } from './budget.ts'
import {
  basisNames,
  clipLabel,
  familyTitle,
  gpus,
  pick,
  sizeOf,
  timeLabel,
  vramOf,
  taskNames,
} from './core.ts'
import type { Run, Filters } from './core.ts'
import { I, useText } from './ui.tsx'
import { Mark, ExportCSV } from './selection.tsx'
import type { Picker } from './selection.tsx'

type Plan = ReturnType<typeof plan>

function WaitChart({
  data,
  budget,
  apply,
}: {
  data: Plan
  budget: number
  apply: (v: number) => void
}) {
  const { t } = useText()
  const { next, tighter } = data
  const active = data.bars.find((b) => b.minutes === budget)
  return (
    <section class="wait-panel" aria-labelledby="wait-title">
      <div class="wait-head">
        <h2 id="wait-title">
          <I name="chart" size={18} />
          {t('Matching GPUs', '达标配置数')}
        </h2>
        <span>{t('Minutes', '分钟')}</span>
      </div>
      <div class="wait-bars" role="group" aria-label={t('Choose a time budget', '选择时间预算')}>
        {data.bars.map(({ minutes, count }) => {
          const text = minutes ? t(minutes + ' min', minutes + ' 分钟') : t('Any time', '不限用时')
          const label = text + t(', ' + count + ' GPU setups', '，' + count + ' 种显卡配置')
          return (
            <button
              type="button"
              key={minutes}
              data-minutes={minutes}
              aria-pressed={minutes === budget}
              title={label}
              onClick={() => apply(minutes)}
            >
              <span class="bar-area">
                <span class="bar-fill" style={{ height: (count / data.total) * 100 + '%' }}>
                  <b>{count}</b>
                </span>
              </span>
              <span class="sr-only">
                {t(count === 1 ? ' GPU setup within ' : ' GPU setups within ', ' 种显卡配置，预算 ')}
              </span>
              <span class="bar-time">
                {minutes || t('Any', '不限')}
                <span class="sr-only">{minutes ? t(' minutes', ' 分钟') : t(' duration', '')}</span>
              </span>
            </button>
          )
        })}
      </div>
      {active && tighter ? (
        <button
          class="wait-hint tighten"
          type="button"
          onClick={() => apply(tighter)}
          title={t(
            'Keep at least one run per setup. Slower workflows may drop out.',
            '每种配置至少保留一条达标记录，较慢的工作流可能被筛掉。',
          )}
        >
          {t(
            tighter +
              ' min still covers ' +
              data.matched.length +
              (data.matched.length === 1 ? ' setup' : ' setups'),
            '缩到 ' + tighter + ' 分钟，仍有 ' + data.matched.length + ' 种配置',
          )}
          <I name="forward" size={15} />
        </button>
      ) : (
        <p class={'wait-hint' + (!active ? ' custom-time' : '')}>
          {active
            ? t('Select a bar to change the time budget.', '点击柱形可切换预算，数字为配置数。')
            : t(
                'Your budget is ' + budget + ' min. Select a bar to try another limit.',
                '当前预算 ' + budget + ' 分钟，点柱形可切换。',
              )}
        </p>
      )}
      {next ? (
        <div class="wait-next">
          <p>
            {t(
              next.additional +
                ' more ' +
                (next.additional === 1 ? 'setup' : 'setups') +
                ' at ' +
                next.minute +
                ' min',
              '等到 ' + next.minute + ' 分钟，多 ' + next.additional + ' 种选择',
            )}
          </p>
          <button type="button" class="text-btn" onClick={() => apply(next.minute)}>
            <span class="next-long">
              {t('Try ' + next.minute + ' min', '改为 ' + next.minute + ' 分钟')}
            </span>
            <span class="next-short">
              {t(next.minute + ' min', next.minute + ' 分钟')} (+{next.additional})
            </span>
            <I name="forward" size={16} />
          </button>
        </div>
      ) : (
        <div class="wait-next at-end">
          <p>
            {t('All timed options for this target are shown.', '已覆盖当前条件下有计时的全部配置。')}
          </p>
        </div>
      )}
    </section>
  )
}

function DeviceRow({
  r,
  count,
  inspect,
  showAll,
  expanded,
  marked,
  mark,
}: Picker & {
  r: Run
  count?: number
  inspect: (r: Run) => void
  showAll?: () => void
  expanded?: boolean
}) {
  const { t, lang } = useText()
  const title = gpus[r.gpu][0]
  const failed = r.outcome !== 'ok'
  return (
    <div
      class={
        'device-row' + (marked.includes(r) ? ' chosen' : '') + (!count && r.time ? ' extra-run' : '')
      }
      data-device={r.gpu}
      data-run={r.id}
    >
      <Mark r={r} marked={marked} mark={mark} />
      <button
        class="device-line"
        onClick={() => inspect(r)}
        title={t('Details and source', '查看参数与来源')}
      >
        <span class="device-name">
          <b>{title}</b>
          <small>{vramOf(r.gpu, lang)}</small>
        </span>
        <span class="device-model">
          <b>{familyTitle(r)}</b>
          <small>
            {pick(lang, taskNames[r.task])}
            {r.steps ? ' · ' + r.steps + t(r.steps === 1 ? ' step' : ' steps', ' 步') : ''}
          </small>
        </span>
        <span class="device-clip">
          <b>
            {failed && t('Target ', '目标 ')}
            {clipLabel(r, lang)}
          </b>
          <small>{sizeOf(r)}</small>
        </span>
        <span class="device-time">
          <b class={failed ? 'red' : ''}>{timeLabel(r, lang)}</b>
          <small>
            {failed
              ? t('No usable clip', '无可用成片')
              : r.time
                ? pick(lang, basisNames[r.basis])
                : t('Completed', '已完成')}
          </small>
        </span>
      </button>
      {count && count > 1 ? (
        <button
          class="see-device"
          onClick={showAll}
          aria-expanded={expanded}
          aria-label={t(
            (expanded ? 'Collapse ' : 'Expand ') + count + ' runs on ' + title,
            (expanded ? '收起' : '展开') + title + ' 的 ' + count + ' 条记录',
          )}
        >
          {count} {t('runs', '条')}
          <I name="chevron" size={14} />
        </button>
      ) : (
        <span class="only-run">{count ? t('1 run', '1 条') : ''}</span>
      )}
    </div>
  )
}

function DeviceGroup({
  choice,
  inspect,
  marked,
  mark,
}: Picker & { choice: DeviceChoice; inspect: (r: Run) => void }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <>
      <DeviceRow
        r={choice.fastest}
        count={choice.results.length}
        marked={marked}
        mark={mark}
        inspect={inspect}
        expanded={expanded}
        showAll={() => setExpanded(!expanded)}
      />
      {expanded &&
        choice.results
          .slice(1)
          .map((r) => <DeviceRow key={r.id} r={r} marked={marked} mark={mark} inspect={inspect} />)}
    </>
  )
}

export function Guide({
  filters,
  apply,
  tab,
  swap,
  byTime,
  order,
  marked,
  mark,
  inspect,
  request,
}: Picker & {
  filters: Filters
  apply: (v: Filters) => void
  tab: Category
  swap: (v: Category) => void
  byTime: boolean
  order: (v: boolean) => void
  inspect: (r: Run) => void
  request: () => void
}) {
  const { t } = useText()
  const data = useMemo(() => plan(filters, byTime ? 'time' : 'target'), [filters, byTime])
  const excluded = data.excluded.length > 0 && (tab === 'failed' || !data.total)
  const over = !excluded && data.beyond.length > 0 && (tab === 'other' || !data.matched.length)
  const visible = over ? data.beyond : data.matched
  const count = data.matched.length
  const rows = excluded ? data.excluded : visible.flatMap((g) => g.results)
  const failed = data.excluded.filter((r) => r.outcome !== 'ok').length
  const heading = excluded
    ? t(
        rows.length + ' ' + (rows.length === 1 ? 'run' : 'runs') + ' excluded',
        rows.length + ' 条记录未计入',
      )
    : !count
      ? t('No confirmed match', '暂无达标配置')
      : over
        ? t(
            visible.length + ' GPU ' + (visible.length === 1 ? 'setup' : 'setups') + ' over budget',
            visible.length + ' 种显卡配置超出预算',
          )
        : t(
            count + ' matching GPU ' + (count === 1 ? 'setup' : 'setups'),
            count + ' 种显卡配置符合目标',
          )
  const helper = t(
    'Each GPU shows its shortest recorded time. Settings and timing methods vary.',
    '每种配置先列用时最短的实测，测试条件可能不同。',
  )
  const summary = excluded
    ? t(
        failed +
          ' failed or unusable, ' +
          (rows.length - failed) +
          ' untimed. Failed runs use the target length. None count toward the time budget.',
        failed +
          ' 条失败或无效，' +
          (rows.length - failed) +
          ' 条未计时。失败记录按目标时长筛选，均不计入达标数。',
      )
    : !data.total
      ? t(
          'No timed runs meet the other requirements, even with no time limit.',
          '即使不限用时，实测库也没有满足其他条件的计时记录。',
        )
      : over
        ? t(
            'These setups meet the other requirements but took longer.',
            '下列配置仅用时超出预算，其他条件均符合。',
          )
        : helper
  return (
    <section
      class={
        'guide-body' +
        (excluded ? ' showing-excluded' : '') +
        (!data.total ? ' no-data' : '') +
        (over ? ' showing-over' : '')
      }
      aria-labelledby="guide-heading"
    >
      <div class="guide-summary">
        <div aria-live="polite" aria-atomic="true">
          <h2 id="guide-heading">{heading}</h2>
          <p>{summary}</p>
        </div>
        {!!rows.length && <ExportCSV rows={rows} scope="gpus" />}
      </div>
      {data.total > 0 && (
        <div class="guide-side">
          <WaitChart
            data={data}
            budget={filters.budget}
            apply={(budget) => apply({ ...filters, budget })}
          />
          <div class="guide-note">
            <I name="info" size={17} />
            <p>
              {excluded
                ? t('Open a row to read the original report.', '点开记录查看原始报告。')
                : t(
                    'Open a time for its source. Expand the run count to see other workflows.',
                    '点用时查出处，点记录数看同卡的其他工作流。',
                  )}
            </p>
          </div>
        </div>
      )}
      {(data.total > 0 || excluded) && (
        <div class="device-list">
          <div class="device-tools">
            <div class="tabs" role="group" aria-label={t('GPU results', '显卡结果')}>
              <button
                type="button"
                aria-pressed={!over && !excluded}
                disabled={!count}
                onClick={() => swap('all')}
              >
                {t('Matched', '达标')}
                <span>{count}</span>
              </button>
              {data.beyond.length > 0 && (
                <button type="button" aria-pressed={over} onClick={() => swap('other')}>
                  {t('Over budget', '超预算')}
                  <span>{data.beyond.length}</span>
                </button>
              )}
              {!!data.excluded.length && (
                <button
                  type="button"
                  aria-pressed={excluded}
                  title={t('Failures and untimed runs', '失败或未计时的实测')}
                  onClick={() => swap('failed')}
                >
                  {t('Excluded', '未计入')}
                  <span>
                    {data.excluded.length}
                    {t(data.excluded.length === 1 ? ' run' : ' runs', ' 条')}
                  </span>
                </button>
              )}
            </div>
            {excluded ? null : !over ? (
              <label class="sort">
                <I name="sort" size={16} />
                <select
                  name="gpu-sort"
                  aria-label={t('Sort GPUs', '显卡排序')}
                  value={byTime ? 'time' : 'target'}
                  onChange={(e) => order(e.currentTarget.value === 'time')}
                >
                  <option value="target">{t('VRAM: low first', '显存从小到大')}</option>
                  <option value="time">{t('Shortest time', '用时从短到长')}</option>
                </select>
                <I name="chevron" size={14} />
              </label>
            ) : (
              <small>{t('Shortest time first', '用时从短到长')}</small>
            )}
          </div>
          <div class="device-header" aria-hidden="true">
            <I name="compare" size={15} />
            <span>{t('GPU / VRAM', '显卡 / 显存')}</span>
            <span>{t('Workflow', '工作流')}</span>
            <span>{t('Clip / Size', '时长 / 尺寸')}</span>
            <span>{excluded ? t('Result', '结果') : t('Render time', '生成用时')}</span>
            <span>{!excluded && t('Runs', '实测')}</span>
          </div>
          {excluded
            ? rows.map((r) => (
                <DeviceRow key={r.id} r={r} marked={marked} mark={mark} inspect={inspect} />
              ))
            : visible.map((g) => (
                <DeviceGroup
                  key={g.fastest.id}
                  choice={g}
                  marked={marked}
                  mark={mark}
                  inspect={inspect}
                />
              ))}
          <p class="device-foot">
            <I name="info" size={16} />
            {excluded
              ? t(
                  'Open a record to check what happened. An incomplete run does not establish a GPU limit.',
                  '点开记录看具体原因。个别设置下的失败不代表整张显卡无法运行。',
                )
              : t(
                  'Select 2–4 runs to compare. Each GPU starts with its shortest time. Settings vary between reports.',
                  '勾选 2 至 4 条记录对比。每种配置先列最短用时，测试条件可能不同。',
                )}
          </p>
        </div>
      )}
      {!data.total && (
        <div class="empty-state">
          <I name="compass" size={34} />
          <h3>{t('Try a shorter clip or fewer filters', '可以缩短成片或放宽筛选条件')}</h3>
          <div class="actions">
            <button class="btn primary" onClick={() => apply(goal)}>
              {t('Try the 10s goal', '试试 10 秒成片')}
            </button>
            <button class="btn" onClick={request}>
              {t('Request a run', '申请补充实测')}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
