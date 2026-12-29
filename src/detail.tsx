import { useMemo, useState } from 'preact/hooks'
import {
  authorOf,
  badgeURL,
  basisNames,
  clipLabel,
  duration,
  familyTitle,
  gpus,
  loadNames,
  notes,
  outcomeNames,
  pick,
  ramOf,
  refLink,
  runIndex,
  runURL,
  sizeOf,
  sources,
  taskNames,
  timeLabel,
  unknown,
  variantTitle,
  vramOf,
  workflowLink,
} from './core.ts'
import type { Run, Lang } from './core.ts'
import {
  fromRun,
  requestURL,
  issueURL,
  jsonSlip,
  knownHardware,
  personalURL,
  toPersonal,
} from './receipt.ts'
import type { Draft } from './receipt.ts'
import { asImage, card, saveBlob, saveCard, badge as badgeFor } from './art.ts'
import { comparisonURL, caseFor } from './comparisons.ts'
import type { Selection } from './comparisons.ts'
import { ExportCSV } from './selection.tsx'
import { GroupTiming, TimeRuler } from './timing.tsx'
import { comparisonCard } from './pairart.ts'
import { Copy, home, icon, I, Out, useText } from './ui.tsx'

export type Modal =
  | { type: 'detail' | 'share'; run: Run }
  | { type: 'compare'; group: Selection; reference?: number }
  | { type: 'create'; d?: Draft }
  | { type: 'personal'; d: Draft }
  | { type: 'about' | 'invalid' | 'request' }
export type Open = (m: Modal) => void
export function Credits({ r }: { r: Run }) {
  const { t } = useText(),
    s = sources[r.src]
  if (!s) return null
  return (
    <div class="credit">
      <Out href={refLink(r)}>
        <I name="book" size={16} />
        {authorOf(r)}
        {r.line ? ' #L' + r.line : ''}
      </Out>
      {s.license && (
        <Out cls="muted" href="https://creativecommons.org/licenses/by/4.0/" arrow={false}>
          CC BY 4.0
        </Out>
      )}
      {s.repo && (
        <span class="credit-origin">
          {s.repo} @ {s.sha?.slice(0, 7)}
        </span>
      )}
      {r.src === 'roan' && (
        <span>
          {t(
            'Adapted from Local AI Video GPU Benchmark, Nov 2026. Minutes converted to seconds.',
            '整理自 Local AI Video GPU Benchmark，2026 年 11 月。用时由分钟换算为秒。',
          )}
        </span>
      )}
      {r.src === 'genkit' && (
        <span>
          {t(
            'Adapted from the GenVidKit index. Normalized units.',
            '基于 GenVidKit 的索引整理并统一单位。',
          )}
        </span>
      )}
    </div>
  )
}
export function Hardware({ r }: { r: Run }) {
  const { lang } = useText()
  const [name, gb] = knownHardware[r.gpu]
  return (
    <>
      {name} <span class="sep">/</span> {gb ? gb + ' GB' : vramOf(r.gpu, lang)}
    </>
  )
}
export function Criteria({ r }: { r: Run }) {
  const { lang, t } = useText()
  const failed = r.outcome !== 'ok'
  const items = [
    [t('GPU', '显卡'), knownHardware[r.gpu][0]],
    [
      t('VRAM', '显存'),
      knownHardware[r.gpu][1] ? knownHardware[r.gpu][1] + ' GB' : vramOf(r.gpu, lang),
    ],
    [t('System RAM', '系统内存'), ramOf(r)],
    [t('Runtime', '运行环境'), r.engine],
    [t('Model', '模型'), familyTitle(r)],
    [t('Variant', '配置'), variantTitle(r) || unknown],
    [t('Input', '输入'), pick(lang, taskNames[r.task])],
    [t('Steps', '采样步数'), r.steps ?? unknown],
    [failed ? t('Requested size', '目标尺寸') : t('Output size', '输出尺寸'), sizeOf(r)],
    [
      failed ? t('Target length', '目标时长') : t('Clip length', '成片时长'),
      r.clip ? clipLabel(r, lang) : unknown,
    ],
    [t('Frames', '帧数'), r.frames ?? unknown],
    [t('Frame rate', '帧率'), r.fps ? r.fps + ' fps' : unknown],
    [t('Model load', '模型加载'), pick(lang, loadNames[r.load])],
    [t('Timing scope', '计时口径'), pick(lang, basisNames[r.basis])],
    [
      failed ? t('Before stop', '中止前用时') : t('Render time', '完成用时'),
      duration(r.time ?? r.spent, lang, true),
    ],
    [t('Outcome', '结果'), pick(lang, outcomeNames[r.outcome])],
    ...(r.vramPeak ? [[t('Peak VRAM', '显存峰值'), r.vramPeak]] : []),
    ...(r.ramPeak ? [[t('Peak RAM', '内存峰值'), r.ramPeak]] : []),
    ...(r.range
      ? [
          [t('Samples', '样本数'), r.repeats],
          [t('Range', '范围'), r.range.join(' – ') + ' s'],
        ]
      : []),
  ]
  return (
    <dl class="facts">
      {items.map(([label, v]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}
export function Detail({ r, open, budget }: { r: Run; open: Open; budget: number }) {
  const { lang, t } = useText()
  const example = workflowLink(r)
  const reproduction = [
    familyTitle(r) + ' / ' + variantTitle(r),
    r.engine + ' · ' + pick(lang, taskNames[r.task]),
    [
      sizeOf(r),
      r.frames ? r.frames + t(' frames', ' 帧') : '',
      r.fps ? r.fps + ' fps' : '',
      r.steps ? r.steps + t(' steps', ' 步') : '',
    ]
      .filter(Boolean)
      .join(' · '),
    pick(lang, notes[r.note]),
    authorOf(r) + ' · ' + refLink(r),
    example,
    runURL(r, lang, home),
  ]
    .filter(Boolean)
    .join('\n')
  const isScript = r.example && /\.(py|ps1)$/.test(r.example)
  return (
    <div class="modal-body">
      <div class="lead-row">
        <div>
          <h3>{familyTitle(r)}</h3>
          <p>
            <Hardware r={r} />
          </p>
        </div>
        <strong class={'large-time ' + (r.outcome !== 'ok' ? 'red' : '')}>
          {timeLabel(r, lang)}
        </strong>
      </div>
      {r.outcome === 'ok' && !!r.time && budget > 0 && (
        <TimeRuler seconds={r.time} minutes={budget} />
      )}
      <p class="paragraph">{pick(lang, notes[r.note])}</p>
      <div class="actions">
        <button class="btn primary" onClick={() => open({ type: 'share', run: r })}>
          <I name="share" />
          {t('Share slip', '分享小票')}
        </button>
        {example && (
          <Out cls="btn" href={example}>
            {isScript
              ? t('Author’s script', '作者脚本')
              : r.src === 'genkit'
                ? t('Original article', '原文')
                : t('Workflow example', '工作流示例')}
          </Out>
        )}
        {r.sample && (
          <Out cls="btn" href={refLink(r, r.sample)}>
            <I name="play" size={15} />
            {t('View sample', '查看样片')}
          </Out>
        )}
      </div>
      {example && (
        <p class="small">
          {t(
            'The author’s example can have different defaults. Match the settings below and review dependencies before running it.',
            '作者示例的默认参数可能不同。运行前请按下表核对参数和依赖。',
          )}
        </p>
      )}
      <Criteria r={r} />
      <Copy
        cls="text-btn"
        label={t('Copy settings and source', '复制参数和来源')}
        value={reproduction}
      />
      <p class="small">
        {t(
          'A dash means the report did not specify this value. Times are observations on the listed host.',
          '横线表示原文没有注明。耗时只对应作者的测试环境。',
        )}
      </p>
      <h4>{t('Original evidence', '原始证据')}</h4>
      <Credits r={r} />
      <div class="actions foot-actions">
        <button class="btn secondary" onClick={() => open({ type: 'create', d: fromRun(r) })}>
          <I name="plus" />
          {t('Log my attempt', '记录我的复测')}
        </button>
        <Copy
          label={t('Copy retest invite', '复制求复测链接')}
          glyph="chain"
          value={requestURL(r, lang, home)}
        />
      </div>
    </div>
  )
}
function summary(r: Run, lang: Lang, url: string, personal: boolean) {
  const [gpu, v] = knownHardware[r.gpu]
  const first = personal ? (lang === 'zh' ? '个人自报' : 'Self-reported') : authorOf(r)
  return [
    first + ' / ' + gpu + ' ' + (v ? v + ' GB' : vramOf(r.gpu, lang)),
    [familyTitle(r), variantTitle(r), pick(lang, taskNames[r.task])].filter(Boolean).join(' · '),
    [
      sizeOf(r),
      clipLabel(r, lang),
      r.steps ? r.steps + (lang === 'zh' ? ' 步' : ' steps') : '',
      pick(lang, loadNames[r.load]),
    ]
      .filter(Boolean)
      .join(' · '),
    timeLabel(r, lang) +
      (r.basis === 'mean' ? ' (' + pick(lang, basisNames.mean) + ', n=' + r.repeats + ')' : ''),
    url,
    personal ? '' : refLink(r),
  ]
    .filter(Boolean)
    .join('\n')
}
export function Share({ run, draft, open }: { run?: Run; draft?: Draft; open: Open }) {
  const { lang, t } = useText(),
    personal = !!draft
  const r = run ?? toPersonal(draft!)
  const url = draft ? personalURL(draft, lang, home) : runURL(r, lang, home)
  const svg = useMemo(() => card(r, lang, url, personal), [lang, url])
  const [error, setError] = useState(false)
  const [consent, setConsent] = useState(false)
  const text = summary(r, lang, url, personal)
  const badge =
    '[![RenderSlip ' +
    knownHardware[r.gpu][0] +
    ' ' +
    timeLabel(r, 'en') +
    '](' +
    badgeURL(r, home) +
    ')](' +
    url +
    ')'
  const source = draft?.base ? runIndex.get(draft.base) : undefined
  const save = async () => {
    try {
      await saveCard(svg, 'renderslip-' + r.id)
    } catch {
      setError(true)
    }
  }
  return (
    <div class="modal-body">
      <img
        alt={text.split('\n').slice(0, 4).join(' ')}
        class="card-preview"
        src={asImage(svg)}
        width="1200"
        height="630"
      />
      <div class="actions spread">
        <Copy cls="btn primary" glyph="chain" label={t('Copy link', '复制链接')} value={url} />
        <button class="btn" onClick={save}>
          <I name="download" size={17} />
          {t('Save PNG', '保存 PNG')}
        </button>
        <Copy label={t('Copy summary', '复制摘要')} value={text} />
        {typeof navigator.share === 'function' && (
          <button
            class="btn"
            onClick={() => void navigator.share({ title: 'RenderSlip', url }).catch(() => {})}
          >
            <I name="share" size={17} />
            {t('Share', '系统分享')}
          </button>
        )}
      </div>
      {error && (
        <p role="alert">
          {t(
            'PNG export failed in this browser. Save the original SVG instead.',
            '浏览器未能导出 PNG，可保存原始 SVG。',
          )}{' '}
          <button
            class="text-btn"
            onClick={() => saveBlob(new Blob([svg], { type: 'image/svg+xml' }), 'renderslip.svg')}
          >
            SVG
          </button>
        </p>
      )}
      {draft ? (
        <div class="personal">
          <p class="notice">
            <I name="shield" />
            {t(
              'This personal link stores the fields below after #. Anyone with the link can read or edit them. No entry has been added to the public dataset.',
              '个人链接把这些参数放在 # 之后。拿到链接的人都能查看或修改它们。此记录没有进入公开数据集。',
            )}
          </p>
          {source && (
            <div class="trial">
              <h4>{t('Your run and its reference', '本次复测与参考记录')}</h4>
              {[source, r].map((item) => (
                <div class="trial-line" key={item.id}>
                  <div>
                    <b>{item === r ? t('Self-report', '个人自报') : source.id}</b>
                    <span>
                      <Hardware r={item} />
                    </span>
                    <small>
                      {familyTitle(item)} / {sizeOf(item)} / {clipLabel(item, lang)}
                    </small>
                  </div>
                  <strong>{timeLabel(item, lang)}</strong>
                </div>
              ))}
              <p class="small">
                {t(
                  'The source author has not verified this retest. Hidden settings can differ.',
                  '原作者未核验本次复测，未列出的参数可能不同。',
                )}
              </p>
              <div class="actions">
                <ComparisonDownload group={[source, r]} url={url} />
                <Out href={runURL(source, lang, home)}>{t('Check original', '查看原记录')}</Out>
              </div>
            </div>
          )}
          <Criteria r={r} />
          <div class="actions">
            <button class="btn" onClick={() => open({ type: 'create', d: draft })}>
              {t('Edit copy', '编辑副本')}
            </button>
            <button
              class="btn"
              onClick={() =>
                saveBlob(new Blob([jsonSlip(draft)], { type: 'application/json' }), 'renderslip.json')
              }
            >
              <I name="download" size={16} />
              {t('Save JSON', '保存 JSON')}
            </button>
          </div>
          <details class="issue">
            <summary>{t('Propose this run for the public dataset', '申请收录到公开数据集')}</summary>
            <p>
              {t(
                'GitHub will receive the JSON in a new issue draft. Check it for private information, add a public source, and choose whether to post. Maintainers review it before indexing.',
                '以下 JSON 会填入 GitHub Issue 草稿。检查内容，补充公开证据后，自行决定是否发布。维护者复核后才会收录。',
              )}
            </p>
            <pre>{jsonSlip(draft)}</pre>
            <label class="check-field">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.currentTarget.checked)}
              />
              {t(
                'I reviewed the fields and agree to send them to GitHub for a draft.',
                '我已检查以上字段，允许把它们带入 GitHub 草稿。',
              )}
            </label>
            {consent ? (
              <Out cls="btn primary" href={issueURL(draft)}>
                {t('Open issue draft', '打开投稿草稿')}
              </Out>
            ) : (
              <button class="btn" disabled>
                {t('Open issue draft', '打开投稿草稿')}
              </button>
            )}
          </details>
        </div>
      ) : (
        <>
          <div class="invite">
            <div>
              <h4>{t('Ask someone to try it', '邀请别人复测')}</h4>
              <p class="small">
                {t(
                  'Send the settings with empty GPU and time fields.',
                  '带上这组参数，留空显卡和实测用时。',
                )}
              </p>
            </div>
            <Copy
              label={t('Copy invite', '复制邀请')}
              glyph="chain"
              value={requestURL(r, lang, home)}
            />
          </div>
          <div class="badge-block">
            <h4>{t('Add this result to a README', '把这条结果放进 README')}</h4>
            <div class="badge-row">
              <img src={asImage(badgeFor(r))} alt={'RenderSlip ' + timeLabel(r, lang)} />
              <Copy value={badge} label={t('Copy Markdown', '复制 Markdown')} cls="text-btn" />
            </div>
          </div>
          <Credits r={r} />
          <button class="text-btn" onClick={() => open({ type: 'detail', run: r })}>
            <I name="back" size={16} />
            {t('View settings and evidence', '查看参数和证据')}
          </button>
        </>
      )}
    </div>
  )
}

export function compareLink(group: Selection, lang: Lang, reference = 0) {
  return comparisonURL(group, lang, home, reference)
}
function ComparisonDownload({
  group,
  url,
  reference = 0,
}: {
  group: Selection
  url: string
  reference?: number
}) {
  const { t, lang } = useText()
  const [fallback, show] = useState(false)
  function save() {
    const svg = comparisonCard(group, lang, url, reference)
    const name = 'renderslip-' + group.map((r) => r.id).join('-vs-')
    if (fallback) saveBlob(new Blob([svg], { type: 'image/svg+xml' }), name + '.svg')
    else void saveCard(svg, name).catch(() => show(true))
  }
  return (
    <button class="btn" onClick={save}>
      <I name="download" size={16} />
      {fallback ? t('Save SVG', '保存 SVG') : t('Save comparison', '保存对比图')}
    </button>
  )
}
export function Compare({
  group,
  open,
  edit,
  reference = 0,
  setReference,
}: {
  group: Selection
  open: Open
  edit: () => void
  reference?: number
  setReference: (index: number) => void
}) {
  const { lang, t } = useText()
  const a = group[reference]
  const example = caseFor(group)
  const [justDiff, setDiff] = useState(false)
  const fields: [string, (r: Run) => string, boolean?][] = [
    [t('GPU', '显卡'), (r) => gpus[r.gpu][0]],
    [t('VRAM', '显存'), (r) => vramOf(r.gpu, lang)],
    [t('RAM', '内存'), ramOf],
    [t('Model', '模型'), familyTitle],
    [t('Variant', '配置'), variantTitle],
    [t('Runtime', '运行环境'), (r) => r.engine],
    [t('Input', '输入'), (r) => pick(lang, taskNames[r.task])],
    [t('Size', '尺寸'), sizeOf],
    [t('Length', '时长'), (r) => (r.clip ? clipLabel(r, lang) : unknown)],
    [t('Frames', '帧数'), (r) => String(r.frames ?? unknown)],
    [t('Frame rate', '帧率'), (r) => String(r.fps ?? unknown)],
    [t('Steps', '步数'), (r) => String(r.steps ?? unknown)],
    [t('Load', '冷热'), (r) => pick(lang, loadNames[r.load])],
    [t('Timing', '计时'), (r) => pick(lang, basisNames[r.basis])],
    [t('Peak VRAM', '显存峰值'), (r) => r.vramPeak || unknown, true],
    [t('Peak RAM', '内存峰值'), (r) => r.ramPeak || unknown, true],
    [t('Result', '结果'), (r) => pick(lang, outcomeNames[r.outcome]), true],
    [t('Time', '生成用时'), (r) => duration(r.time, lang, true), true],
    [t('Author', '作者'), authorOf],
  ]
  const differs = (fn: (r: Run) => string) => group.some((r) => fn(r) !== fn(a))
  const diff = fields.filter(([, fn, out]) => !out && differs(fn))
  const message = group.some((r) => r.outcome !== 'ok')
    ? t(
        'An unfinished run has no completion time. Its duration is a target.',
        '未完成的记录只有目标时长，不能拿中止前用时比速度。',
      )
    : group.some((r) => !r.time)
      ? t(
          'Untimed completions have no bar. Missing time does not mean zero.',
          '未计时的成片不绘制横条，缺少用时不能算作零秒。',
        )
      : group.some((r) => r.basis !== a.basis)
        ? t(
            'Timing methods differ. Check what each author measured before comparing times.',
            '计时口径不同，请先核对每条记录的计时范围再比较耗时。',
          )
        : group.some((r) => r.load !== a.load)
          ? t(
              'Model loading differs. A warm run can skip work that a cold run pays for.',
              '记录的加载状态不同，热运行可能省去首次加载开销。',
            )
          : diff.length
            ? t(
                'Settings differ. A faster time cannot be attributed to any one change.',
                '条件有差异，不能把耗时变化归因于单个参数。',
              )
            : t(
                'Visible fields match. Unreported settings, caches and versions may still differ.',
                '已列条件一致，隐藏的设置、缓存或版本仍可能不同。',
              )
  return (
    <div class="modal-body">
      {example && <h3>{pick(lang, example.title)}</h3>}
      <GroupTiming group={group} reference={reference} setReference={setReference} />
      <p class="notice">
        <I name="info" />
        {example ? pick(lang, example.note) : message}
      </p>
      <div class="actions between compare-actions">
        <label class="check-field">
          <input
            type="checkbox"
            checked={justDiff}
            onChange={(e) => setDiff(e.currentTarget.checked)}
          />
          {t('Only differences', '只看差异')}
        </label>
        <div class="actions">
          <button type="button" class="text-btn" onClick={edit}>
            <I name="compare" size={16} />
            {t('Edit selection', '调整选择')}
          </button>
          <ExportCSV scope="comparison" rows={group} />
          <ComparisonDownload
            group={group}
            reference={reference}
            url={compareLink(group, lang, reference)}
          />
          <Copy
            cls="text-btn"
            label={t('Copy comparison', '复制对比链接')}
            glyph="chain"
            value={compareLink(group, lang, reference)}
          />
        </div>
      </div>
      {group.length > 2 && (
        <p class="matrix-hint">
          {t('Swipe the table to see every run.', '左右滑动表格查看全部记录。')}
        </p>
      )}
      <div
        class={group.length > 2 ? 'matrix-scroll' : 'matrix-wrap'}
        role={group.length > 2 ? 'region' : undefined}
        aria-label={group.length > 2 ? t('Comparison table', '参数对比表') : undefined}
        tabIndex={group.length > 2 ? 0 : undefined}
      >
        <table class="matrix" data-columns={group.length}>
          <thead>
            <tr>
              <th scope="col">{t('Record', '记录')}</th>
              {group.map((r, i) => (
                <th key={r.id} scope="col">
                  {group.length > 2 && (
                    <span class={'column-letter' + (i === reference ? ' is-base' : '')}>
                      {'ABCD'[i]}
                    </span>
                  )}
                  <button class="text-btn" onClick={() => open({ type: 'detail', run: r })}>
                    {r.id}
                  </button>
                  {r.sample && (
                    <Out cls="matrix-sample" href={refLink(r, r.sample)}>
                      <I name="play" size={13} />
                      {t('Sample', '样片')}
                    </Out>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fields
              .filter(([, fn]) => !justDiff || differs(fn))
              .map(([label, fn]) => (
                <tr key={label} class={differs(fn) ? 'diff' : ''}>
                  <th scope="row">{label}</th>
                  {group.map((r) => (
                    <td key={r.id} class={fn(r) !== fn(a) ? 'changed' : ''}>
                      {fn(r)}
                    </td>
                  ))}
                </tr>
              ))}
            <tr>
              <th scope="row">{t('Evidence', '证据')}</th>
              {group.map((r) => (
                <td key={r.id}>
                  <Out href={refLink(r)}>{t('Source', '原文')}</Out>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p class="small">
        {t(
          'Missing values appear as dashes. Matching blanks do not imply identical conditions.',
          '横线表示未提供，多条记录缺失同一字段不代表条件一致。',
        )}
      </p>
    </div>
  )
}
export function ReceiptMark() {
  return (
    <span class="wordmark">
      <img width="32" height="32" alt="" src={icon} />
      RenderSlip
    </span>
  )
}
