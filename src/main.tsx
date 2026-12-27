import { render } from 'preact'
import { useEffect, useMemo, useState } from 'preact/hooks'
import { comparisons } from './comparisons.ts'
import {
  pick,
  timeLabel,
  families,
  notes,
  asOf,
  outcomeNames,
  taskNames,
  loadNames,
  authorOf,
  devices,
  empty,
  familyTitle,
  gpus,
  initial,
  queryFor,
  readQuery,
  repoURL,
  runs,
  runIndex,
  search,
  sources,
  variantTitle,
} from './core.ts'
import type { Lang, Run, Sort, Filters } from './core.ts'
import { Appearance, Dialog, graphic, home, I, Language, offline, Out, useText } from './ui.tsx'
import { Compare, Detail, ReceiptMark, Share, compareLink } from './detail.tsx'
import type { Modal } from './detail.tsx'
import { PairTiming } from './timing.tsx'
import { AddRun, Request } from './create.tsx'
import { Controls } from './filters.tsx'
import { Fallbacks, Heading, Table, Slip, subset } from './results.tsx'
import type { Category } from './results.tsx'
import { challenge, decodeSlip, encodeSlip } from './receipt.ts'
import { saveBlob } from './art.ts'

interface Route {
  lang: Lang
  library: boolean
  filters: Filters
  modal?: Modal
  keyword: string
  category: Category
  sort: Sort
  selected?: string
}
function fromURL(): Route {
  const q = new URLSearchParams(location.search)
  const lang: Lang =
    q.get('lang') === 'zh' ||
    (q.get('lang') !== 'en' && navigator.language.toLowerCase().startsWith('zh'))
      ? 'zh'
      : 'en'
  const library = q.get('view') === 'all'
  const path = location.pathname.match(/\/r\/([\w-]+)\/(?:index\.html)?$/)
  const casePath = location.pathname.match(/\/c\/([\w-]+)\/(?:index\.html)?$/)
  const key = path?.[1] || q.get('run')
  const ref = runIndex.get(key || '')
  const category = q.get('tab') || 'all',
    sort = q.get('sort') || 'target'
  const state: Route = {
    lang,
    library,
    filters: readQuery(q, ref ? { ...empty, gpu: ref.gpu } : library ? empty : initial),
    keyword: library ? (q.get('q') || '').slice(0, 80) : '',
    category: ['fit', 'other', 'failed'].includes(category) ? (category as Category) : 'all',
    sort: ['time', 'length', 'pixels'].includes(sort) ? (sort as Sort) : 'target',
    selected: key || q.get('pick') || undefined,
  }
  if (location.hash.startsWith('#s1=')) {
    const d = decodeSlip(location.hash)
    state.modal = d ? { type: 'personal', d } : { type: 'invalid' }
  } else if (key) {
    state.modal = ref ? { type: 'detail', run: ref } : { type: 'invalid' }
  } else if (casePath) {
    const match = comparisons.find((c) => c.slug === casePath[1])
    state.modal = match ? { type: 'compare', pair: match.pair } : { type: 'invalid' }
  } else if (q.has('compare')) {
    const ids = q.get('compare')!.split('~')
    const a = runIndex.get(ids[0]),
      b = runIndex.get(ids[1])
    state.modal =
      a && b && a !== b && ids.length === 2 ? { type: 'compare', pair: [a, b] } : { type: 'invalid' }
  } else if (q.has('retest')) {
    const r = runIndex.get(q.get('retest')!)
    state.modal = r ? { type: 'create', d: challenge(r) } : { type: 'invalid' }
  } else if (q.get('add') === '1') {
    state.modal = { type: 'create' }
  } else if (q.get('about') === '1') state.modal = { type: 'about' }
  return state
}
function serialize(s: Route) {
  const q = queryFor(s.filters)
  q.set('lang', s.lang)
  if (s.library) q.set('view', 'all')
  if (s.library && s.keyword) q.set('q', s.keyword)
  if (s.sort !== 'target') q.set('sort', s.sort)
  if (s.category !== 'all') q.set('tab', s.category)
  if (s.selected) q.set('pick', s.selected)
  return q
}
function persist(route: Route) {
  if (offline) return
  const m = route.modal,
    q = serialize(route)
  let url = home + '?' + q
  if (m?.type === 'personal') url = home + '?lang=' + route.lang + '#' + encodeSlip(m.d)
  else if (m?.type === 'detail' || m?.type === 'share') url = home + 'r/' + m.run.id + '/?' + q
  else if (m?.type === 'compare') url = compareLink(m.pair, route.lang)
  else if (m?.type === 'about') url += '&about=1'
  else if (m?.type === 'create') url += m.d?.base ? '&retest=' + m.d.base : '&add=1'
  if (location.href !== url && m?.type !== 'invalid') history.replaceState(null, '', url)
}
function Method() {
  const { t } = useText()
  const failed = runs.filter((r) => r.outcome !== 'ok').length
  return (
    <div class="modal-body method">
      <p>
        {t(
          'RenderSlip indexes public measurements for local AI video. It does not simulate GPU performance, score quality or run a model in your browser.',
          'RenderSlip 整理本地生成 AI 视频的公开实测。网站不模拟显卡性能，不评价画质，也不会在浏览器里运行视频模型。',
        )}
      </p>
      <div class="facts-summary">
        {[
          [runs.length, t('records', '条记录')],
          [runs.filter((r) => r.time).length, t('timed', '条有用时')],
          [failed, t('failed or unusable', '条失败或无效')],
          [Object.keys(sources).length, t('reports', '份报告')],
        ].map(([n, l]) => (
          <div key={l}>
            <b>{n}</b>
            <span>{l}</span>
          </div>
        ))}
      </div>
      <h3>{t('What counts as a match?', '怎样算达标？')}</h3>
      <p>
        {t(
          'A reported completion must have a time. We compare the recorded values with the minimum clip length and maximum minutes before formatting. Some reports publish rounded values or means over several runs. A match is an observation, not a guarantee.',
          '有完成用时的成功记录才能达标。先按原文数值检查最短成片时长与最长等待时间，再做显示舍入。部分作者只提供了约数或多次均值。达标只说明曾经跑完。',
        )}
      </p>
      <p>
        {t(
          'Graphics card, model, input, load, runtime, short side and format narrow the records. The RAM filter compares reported host capacity to your chosen ceiling by nominal size (GB or GiB as published). An unknown capacity cannot pass that limit. Peak usage is shown separately.',
          '显卡、模型、输入、加载状态、运行环境、短边与画幅用来缩小范围。主存按作者标注的容量数字与上限比较，保留原文 GB 或 GiB 单位。容量不明时无法通过该限制。峰值占用单列。',
        )}
      </p>
      <p>
        {t(
          'The 8 GB filter excludes artificially capped cards and unified memory. Laptop GPUs keep their own names. A VRAM class includes different devices. There is no speed extrapolation between them.',
          '8 GB 筛选排除人为限额与统一内存。笔记本显卡按作者写明的型号单列。同一显存档仍有不同设备，不把其中一台的速度外推给其他机器。',
        )}
      </p>
      <h3>{t('Read a result', '读懂一条记录')}</h3>
      <p>
        {t(
          'A failure describes one attempt. A stall is not classified as an out-of-memory error. Time before failure never competes with a completed run. Cold includes initial loading. Warm can reuse loaded weights. Unknown stays unknown.',
          '失败只对应一次尝试。停滞不会被自动归为显存不足，失败前耗时也不会参与达标判断。冷启动含首次加载，热运行可能复用已加载权重，未注明的保留未知。',
        )}
      </p>
      <p>
        {t(
          'Rows can be individual trials or aggregates. Sources were selected for documented settings, with uneven coverage. The counts do not measure success rates. Follow each source link for its full method and license.',
          '既有单次记录，也有汇总结果。优先收录设置清楚的公开报告，覆盖不均，条目数不能用来估算成功率。完整方法和许可请看各条原始证据。',
        )}
      </p>
      <p>
        {t(
          'The header is AI-generated artwork. Open Sample on a record to see the author’s output.',
          '页首风景图为 AI 生成的项目封面。想看实际成片，可以打开记录中的「样片」查看原作者的输出。',
        )}
      </p>
      <h3>{t('Sharing & data', '分享与数据')}</h3>
      <p>
        {t(
          'Personal slips contain predefined fields in the URL fragment. They are unreviewed and editable. Public inclusion requires separate review. No uploads, analytics scripts or model calls are needed for local use.',
          '个人小票把预设字段写进链接片段，未经审核，内容可修改。公开收录需另行复核。本站不上传导入文件，不接入分析脚本，不请求模型。',
        )}
      </p>
      <div class="actions">
        <Out cls="btn" href={repoURL + '/blob/main/docs/method.md'}>
          {t('Source notes & licenses', '数据说明与许可')}
        </Out>
        <button
          class="btn"
          onClick={() =>
            saveBlob(
              new Blob(
                [
                  JSON.stringify(
                    {
                      asOf,
                      sources,
                      gpus,
                      families,
                      notes,
                      runs,
                      attribution: repoURL + '/blob/main/docs/method.md',
                    },
                    null,
                    2,
                  ),
                ],
                { type: 'application/json' },
              ),
              'renderslip-dataset.json',
            )
          }
        >
          <I name="download" />
          {t('Export dataset', '导出数据集')}
        </button>
      </div>
    </div>
  )
}
function FinderCover({
  about,
  first,
  second,
  compare,
}: {
  about: () => void
  first?: Run
  second?: Run
  compare: (pair: [Run, Run]) => void
}) {
  const { lang, t } = useText()
  // Print only timed results from the same report with comparable output settings.
  const pair: [Run, Run] | undefined =
    first &&
    second &&
    first.time &&
    second.time &&
    first.outcome === 'ok' &&
    second.outcome === 'ok' &&
    first.src === second.src &&
    first.gpu === second.gpu &&
    first.family === second.family &&
    first.task === second.task &&
    first.clip &&
    first.clip === second.clip &&
    first.width &&
    first.width === second.width &&
    first.height &&
    first.height === second.height &&
    first.steps &&
    second.steps &&
    first.steps !== second.steps
      ? [first, second]
      : undefined
  return (
    <div class="wrap hero">
      <div class="hero-copy">
        <h1>{t('Can my GPU render it?', 'AI 视频工作流实测')}</h1>
        <p>
          {t(
            'Find a tested AI video workflow for your GPU and time budget.',
            '选好显卡和时间预算，看看哪些工作流跑得动。',
          )}
        </p>
        <div class="cover-actions">
          <button class="hero-meta" onClick={about}>
            <I name="database" size={15} />
            {t(runs.length + ' AI video runs', runs.length + ' 条公开实测')}
            <span aria-hidden="true" />
            <I name="chip" size={16} />
            {t(devices.length + ' GPU setups', devices.length + ' 种显卡配置')}
            <I name="info" size={14} />
          </button>
          {pair && (
            <button
              class="mini-slip"
              onClick={() => compare(pair)}
              title={pair
                .map((r) => r.steps + t(' steps in ', ' 步用时 ') + timeLabel(r, lang))
                .join(' / ')}
            >
              <I name="compare" size={16} />
              <span>
                {t('Compare ', '对比 ')}
                {pair[0].steps}
                {t(' vs ', ' 步与 ')}
                {pair[1].steps}
                {t(' steps', ' 步')}
              </span>
              <span class="sr-only">
                {gpus[pair[0].gpu][0]} {timeLabel(pair[0], lang)} / {timeLabel(pair[1], lang)}
              </span>
              <I name="right" size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function App({ state, set }: { state: Route; set: (next: Route) => void }) {
  const { lang, t } = useText()
  const { library, modal, filters, keyword, category, sort } = state
  const [marked, setMarked] = useState<Run[]>([])
  const change = (partial: Partial<Route>) => set({ ...state, ...partial })
  const open = (modal: Modal) => change({ modal })
  const close = () => change({ modal: undefined })
  const items = useMemo(() => {
    const words = keyword.trim().toLowerCase().split(/\s+/).filter(Boolean)
    const filtered = words.length
      ? runs.filter((r) => {
          const hay = [
            r.id,
            gpus[r.gpu][0],
            r.engine,
            familyTitle(r),
            variantTitle(r),
            r.task,
            authorOf(r),
            r.outcome,
            ...outcomeNames[r.outcome],
            ...taskNames[r.task],
            ...loadNames[r.load],
            r.width && r.height ? r.width + 'x' + r.height : '',
          ]
            .join(' ')
            .toLowerCase()
          return words.every((s) => hay.includes(s))
        })
      : runs
    return search(filters, sort, filtered)
  }, [filters, keyword, sort])
  const hasMatch = items.some((row) => row.flag === 'fit')
  const active = subset(items, category)
  const selected = active.find((s) => s.run.id === state.selected) || active[0]
  const alt =
    selected &&
    (items.find(
      (s) =>
        s.run.id !== selected.run.id &&
        s.run.src === selected.run.src &&
        s.run.gpu === selected.run.gpu &&
        s.run.time &&
        s.run.clip === selected.run.clip,
    ) ||
      items.find(
        (s) => s.run.id !== selected.run.id && s.run.gpu === selected.run.gpu && s.run.time,
      ) ||
      active.find((s) => s !== selected))
  const apply = (f: Filters, clear = false) =>
    change({ filters: f, category: 'all', selected: undefined, keyword: clear ? '' : keyword })
  const navigate = (all: boolean) => {
    change({
      library: all,
      filters: all ? empty : initial,
      keyword: '',
      category: 'all',
      sort: 'target',
      selected: undefined,
      modal: undefined,
    })
    window.scrollTo({ top: 0 })
  }
  const title = {
    detail: t('Run details', '实测详情'),
    compare: t('Compare settings', '对比参数'),
    share: t('Share this run', '分享实测结果'),
    personal: t('Your personal slip', '个人小票'),
    create:
      modal?.type === 'create' && modal.d?.base
        ? t('Retest a workflow', '复测工作流')
        : t('Add a run', '记录实测'),
    about: t('How it works', '收录与匹配规则'),
    invalid: t('Invalid link', '链接无效'),
    request: t('Request a measurement', '申请补充实测'),
  }
  const filtersUrl = home + '?' + serialize({ ...state, selected: undefined })
  const compare = (pair: [Run, Run]) => open({ type: 'compare', pair })
  return (
    <>
      <header class={'mast' + (library ? ' catalog-mast' : '')}>
        <div class="panorama">
          <img
            class="hero-image"
            src={graphic}
            alt=""
            width="2172"
            height="724"
            fetchPriority="high"
          />
        </div>
        <div class="wrap mast-inner">
          <button
            class="brand"
            onClick={() => navigate(false)}
            aria-label={t('RenderSlip home', 'RenderSlip 首页')}
          >
            <ReceiptMark />
          </button>
          <nav aria-label={t('Navigation', '主导航')}>
            <button aria-current={!library ? 'page' : undefined} onClick={() => navigate(false)}>
              <I name="chip" size={17} />
              {t('GPU finder', '查配置')}
            </button>
            <button aria-current={library ? 'page' : undefined} onClick={() => navigate(true)}>
              <I name="stack" size={17} />
              {t('All runs', '实测库')}
            </button>
            <button onClick={() => open({ type: 'about' })}>
              <I name="book" size={17} />
              {t('How it works', '收录规则')}
            </button>
          </nav>
          <div class="top-actions">
            <button
              class="language icon-btn"
              onClick={() => change({ lang: lang === 'en' ? 'zh' : 'en' })}
              aria-label={t('切换到中文', 'EN · Switch to English')}
            >
              <I name="language" size={17} />
              {t('中文', 'EN')}
            </button>
            <Out cls="git" href={repoURL} arrow={false}>
              <I name="git" size={21} />
              <span class="sr-only">GitHub</span>
            </Out>
            <Appearance />
            <button class="btn primary new-run" onClick={() => open({ type: 'create' })}>
              <I name="plus" size={18} />
              <span>{t('Add a run', '记录实测')}</span>
            </button>
          </div>
        </div>
        {library ? (
          <div class="wrap library-heading">
            <h1>{t('All video benchmarks', '视频工作流实测库')}</h1>
            <p>
              {t(
                'Explore ' +
                  runs.length +
                  ' runs from ' +
                  Object.keys(sources).length +
                  ' public reports, including unsuccessful attempts.',
                '收录 ' +
                  Object.keys(sources).length +
                  ' 份公开报告中的 ' +
                  runs.length +
                  ' 条实测，包含未出片的记录。',
              )}
            </p>
          </div>
        ) : (
          <FinderCover
            first={selected?.run}
            second={alt?.run}
            compare={compare}
            about={() => open({ type: 'about' })}
          />
        )}
      </header>
      <main class={'wrap ' + (library ? 'library' : 'finder')}>
        <Controls
          key={library ? 'lib' : 'find'}
          f={filters}
          apply={apply}
          open={open}
          library={library}
          url={filtersUrl}
          keyword={keyword}
          searchText={(s) => change({ keyword: s, category: 'all', selected: undefined })}
        />
        <section class={'outcomes ' + (!selected ? 'empty' : '')} aria-labelledby="results-title">
          <div
            class={
              'results-main' +
              (library || !hasMatch || filters.gpu === 'all' || filters.gpu.startsWith('vram-')
                ? ' explained'
                : '')
            }
          >
            <Heading lib={library} items={items} filters={filters} />
            {!library && !hasMatch && (
              <Fallbacks
                f={filters}
                apply={(filters, selected) => change({ filters, selected, category: 'all' })}
              />
            )}
            {items.length > 0 && (
              <Table
                items={items}
                category={category}
                setCategory={(category) => change({ category, selected: undefined })}
                sort={sort}
                setSort={(sort) => change({ sort, selected: undefined })}
                selected={selected}
                select={(r) =>
                  change({
                    selected: r.id,
                    modal:
                      matchMedia('(max-width: 920px)').matches || r === selected?.run
                        ? { type: 'detail', run: r }
                        : undefined,
                  })
                }
                filters={filters}
                marked={marked}
                mark={(r) =>
                  setMarked(
                    marked.includes(r) ? marked.filter((m) => m !== r) : [...marked.slice(-1), r],
                  )
                }
              />
            )}
            {!selected && (
              <div class="empty-state">
                <I name="search" size={32} />
                <h3>{t('No results for this selection', '当前条件下没有结果')}</h3>
                <div class="actions">
                  <button class="btn" onClick={() => apply({ ...empty, gpu: filters.gpu }, true)}>
                    {t('Show all for this GPU', '查看这张卡的全部记录')}
                  </button>
                  <button class="btn secondary" onClick={() => open({ type: 'request' })}>
                    {t('Request a run', '申请补充实测')}
                  </button>
                </div>
              </div>
            )}
          </div>
          {selected && (
            <Slip
              selected={selected}
              filters={filters}
              open={open}
              other={alt?.run}
              compare={(r) => compare([selected.run, r])}
            />
          )}
        </section>
        {!library && (
          <section class="cases" aria-labelledby="cases-label">
            <h2 id="cases-label">{t('What changed between runs?', '两次测试差在哪里？')}</h2>
            <div class="case-grid">
              {comparisons.map((c) => (
                <button key={c.slug} onClick={() => compare(c.pair)}>
                  <span class="case-meta">
                    {familyTitle(c.pair[0])} · {gpus[c.pair[0].gpu][0]}
                    <I name="forward" size={17} />
                  </span>
                  <b>{pick(lang, c.title)}</b>
                  <PairTiming pair={c.pair} compact />
                </button>
              ))}
            </div>
          </section>
        )}
        <div class="contribute">
          <div>
            <h3>{t('Different result on your machine?', '你的机器跑出了不同结果？')}</h3>
            <p>
              {t(
                'Make a shareable slip from a run, even if it failed. Your prompts and files stay local.',
                '成功、停滞和显存不足都值得记录。分享参数，提示词和文件留在本机。',
              )}
            </p>
          </div>
          <button class="btn" onClick={() => open({ type: 'create' })}>
            <I name="plus" />
            {t('Add a run', '记录实测')}
          </button>
        </div>
      </main>
      <footer class="wrap site-foot">
        <span>
          RenderSlip · {t('Data checked', '数据核对')} {asOf}
        </span>
        <div>
          <button onClick={() => open({ type: 'about' })}>
            {t('Sources & method', '来源与方法')}
          </button>
          <Out href={repoURL + '/releases/latest'}>{t('Offline version', '离线版')}</Out>
          <Out href={repoURL}>{t('Source code', '源代码')}</Out>
        </div>
      </footer>
      {marked.length > 0 && (
        <div class="compare-bar">
          <div class="compare-inner">
            <button
              class="icon-btn"
              aria-label={t('Clear comparison', '清空对比')}
              onClick={() => setMarked([])}
            >
              <I name="x" size={18} />
            </button>
            <span>
              {marked.length === 1
                ? t('Select one more run', '再选一条即可对比')
                : t('2 runs selected', '已选 2 条记录')}
            </span>
            <div class="selection">
              {marked.map((r) => (
                <button key={r.id} onClick={() => setMarked(marked.filter((m) => m !== r))}>
                  {r.id} <I name="x" size={14} />
                </button>
              ))}
            </div>
            <button
              class="btn primary"
              disabled={marked.length !== 2}
              onClick={() => compare([marked[0], marked[1]])}
            >
              <I name="compare" size={16} />
              {t('Compare', '对比')}
            </button>
          </div>
        </div>
      )}
      {modal && (
        <Dialog key={modal.type} close={close} title={title[modal.type]} style={modal.type}>
          {modal.type === 'about' ? (
            <Method />
          ) : modal.type === 'detail' ? (
            <Detail r={modal.run} open={open} budget={filters.budget} />
          ) : modal.type === 'compare' ? (
            <Compare pair={modal.pair} open={open} />
          ) : modal.type === 'share' ? (
            <Share run={modal.run} open={open} />
          ) : modal.type === 'personal' ? (
            <Share draft={modal.d} open={open} />
          ) : modal.type === 'create' ? (
            <AddRun d={modal.d} open={open} />
          ) : modal.type === 'request' ? (
            <Request open={open} />
          ) : (
            <div class="modal-body">
              <p>
                {t(
                  'This record link is incomplete or not supported. No values were imported.',
                  '记录链接不完整或版本不支持，没有导入任何参数。',
                )}
              </p>
              <button class="btn primary" onClick={close}>
                {t('Browse runs', '浏览实测')}
              </button>
            </div>
          )}
        </Dialog>
      )}
    </>
  )
}
function Root() {
  const [state, set] = useState<Route>(fromURL)
  useEffect(() => {
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en'
    const run =
      state.modal?.type === 'detail' || state.modal?.type === 'share' ? state.modal.run : undefined
    document.title =
      (run ? gpus[run.gpu][0] + ' · ' + familyTitle(run) + ' | ' : '') +
      'RenderSlip · ' +
      (state.lang === 'zh' ? 'AI 视频工作流实测' : 'AI video benchmarks')
  }, [state.lang, state.modal])
  useEffect(() => {
    const read = () => set(fromURL())
    window.addEventListener('popstate', read)
    window.addEventListener('hashchange', read)
    return () => {
      window.removeEventListener('popstate', read)
      window.removeEventListener('hashchange', read)
    }
  }, [])
  return (
    <Language.Provider value={state.lang}>
      <App
        state={state}
        set={(s) => {
          persist(s)
          set(s)
        }}
      />
    </Language.Provider>
  )
}
render(<Root />, document.querySelector('#app')!)
