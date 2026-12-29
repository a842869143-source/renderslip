import { useState } from 'preact/hooks'
import {
  devices,
  gpus,
  families,
  taskNames,
  loadNames,
  vramOf,
  vramSizes,
  ramClasses,
  presets,
  empty,
  pick,
  initial,
} from './core.ts'
import { goal, targets } from './budget.ts'
import type { Filters } from './core.ts'
import { I, useText, Copy } from './ui.tsx'
import type { Glyph } from './ui.tsx'
import type { Open } from './detail.tsx'

type Choices = [string, string][]
const formats = {
  portrait: ['Portrait', '竖屏'],
  landscape: ['Landscape', '横屏'],
  square: ['Square', '方形'],
}
export function Controls({
  f,
  apply,
  open,
  library,
  guide,
  url,
  keyword,
  searchText,
}: {
  f: Filters
  apply: (v: Filters, clear?: boolean) => void
  open: Open
  library: boolean
  guide: boolean
  url: string
  keyword: string
  searchText: (s: string) => void
}) {
  const { lang, t } = useText()
  // Shared and preset searches keep their constraints legible on small screens.
  // Removing a label changes only that filter.
  function activeFilters(v: Filters) {
    const active: [keyof Filters, string][] = []
    if (guide && v.gpu !== 'all') {
      const label = v.gpu.startsWith('vram-')
        ? v.gpu.slice(5) + ' GB ' + t('cards', '显卡')
        : gpus[v.gpu][0] + ' · ' + vramOf(v.gpu, lang)
      active.push(['gpu', label])
    }
    if (!guide && v.model !== 'all') active.push(['model', families[v.model]])
    if (v.task !== 'all') active.push(['task', pick(lang, taskNames[v.task])])
    if (v.pixels) active.push(['pixels', t('Short side ≥ ', '短边 ≥ ') + v.pixels + ' px'])
    if (v.orientation !== 'all') active.push(['orientation', pick(lang, formats[v.orientation])])
    if (v.load !== 'all') active.push(['load', pick(lang, loadNames[v.load])])
    if (v.engine !== 'all')
      active.push(['engine', v.engine === 'comfy' ? 'ComfyUI' : 'ltx-pipelines'])
    if (v.examples) active.push(['examples', t('Has example or guide', '有示例或教程')])
    if (v.samples) active.push(['samples', t('Has a sample clip', '有成片样例')])
    return active
  }
  const active = activeFilters(f)
  const extra = active.length
  const expand = (n: number) => n > 0 && !window.matchMedia('(max-width: 680px)').matches
  const [more, show] = useState(() => expand(extra))
  const [manual, setManual] = useState('')
  const any = t('Any', '不限')
  const reset = () => {
    apply(guide ? goal : library ? empty : initial, true)
    show(false)
    setManual('')
  }
  const label = t('Graphics card', '显卡型号')
  const options: [string, Filters][] = guide
    ? targets.map(([en, zh, v]) => [t(en, zh), v])
    : presets.map(([id, p]) => [gpus[id][0].replace('RTX ', '') + (id === '5090' ? ' · 4K' : ''), p])
  function update(key: keyof Filters, v: string) {
    if (key === 'gpu' && v === 'request') {
      open({ type: 'request' })
      return
    }
    if (v === 'custom') {
      setManual(key)
      return
    }
    const data = { ...f, [key]: typeof f[key] === 'number' ? Number(v) : v }
    if (key === 'gpu' && !guide) data.ram = 0
    apply(data)
  }
  function numeric(
    k: 'ram' | 'clip' | 'budget',
    header: string,
    glyph: Glyph,
    units: string,
    vals: number[],
    max: number,
  ) {
    const nums = [...new Set([0, ...vals, f[k]])].sort((a, b) => a - b)
    return (
      <div class="param">
        <label class="ctrl-label" for={'control-' + k}>
          <I name={glyph} size={17} />
          {header}
        </label>
        {manual === k ? (
          <div class="number-edit">
            <input
              aria-label={header}
              name={k}
              id={'control-' + k}
              type="number"
              min="0"
              step="0.001"
              max={max}
              value={f[k] || ''}
              placeholder={any}
              autoFocus
              onInput={(e) => {
                const n = Number(e.currentTarget.value)
                if (Number.isFinite(n))
                  apply({ ...f, [k]: Math.round(Math.max(0, Math.min(max, n)) * 1000) / 1000 })
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === 'Escape') setManual('')
              }}
            />
            <span>{units}</span>
            <button
              class="icon-btn"
              aria-label={t('Use value', '确认数值')}
              onClick={() => setManual('')}
            >
              <I name="check" />
            </button>
          </div>
        ) : (
          <div class="select-wrap">
            <select
              id={'control-' + k}
              name={k}
              value={f[k]}
              onChange={(e) => update(k, e.currentTarget.value)}
            >
              {nums.map((v) => (
                <option key={v} value={v}>
                  {v ? v + ' ' + units : any}
                </option>
              ))}
              <option value="custom">{t('Custom…', '自定义…')}</option>
            </select>
            <I name="chevron" size={17} />
          </div>
        )}
      </div>
    )
  }
  function filter(k: keyof Filters, label: string, choices: Choices) {
    return (
      <label class="subctrl">
        <span>{label}</span>
        <select name={k} value={String(f[k])} onChange={(e) => update(k, e.currentTarget.value)}>
          <option value={typeof f[k] === 'number' ? '0' : 'all'}>{any}</option>
          {choices.map(([v, name]) => (
            <option key={v} value={v}>
              {name}
            </option>
          ))}
        </select>
      </label>
    )
  }
  const trans = (o: Record<string, string[]>): Choices =>
    Object.entries(o).map(([v, d]) => [v, pick(lang, d)])
  return (
    <section class="controls" aria-label={t('Find measured runs', '查找实测记录')}>
      {library && (
        <div class="library-search">
          <I name="search" size={21} />
          <input
            aria-label={t('Search public reports', '搜索公开报告')}
            type="search"
            placeholder={t(
              'Search by GPU, model, author or runtime…',
              '搜索显卡、模型、作者或运行环境…',
            )}
            value={keyword}
            onInput={(e) => searchText(e.currentTarget.value.slice(0, 80))}
          />
        </div>
      )}
      <div class="main-controls">
        {guide ? (
          <div class="param gpu-param">
            <label class="ctrl-label" for="control-model">
              <I name="stack" size={17} />
              {t('Model family', '模型系列')}
            </label>
            <div class="select-wrap">
              <select
                id="control-model"
                name="model"
                value={f.model}
                onChange={(e) => update('model', e.currentTarget.value)}
              >
                <option value="all">{t('All models', '全部模型')}</option>
                {Object.entries(families).map(([key, v]) => (
                  <option key={key} value={key}>
                    {v}
                  </option>
                ))}
              </select>
              <I name="chevron" size={17} />
            </div>
          </div>
        ) : (
          <div class="param gpu-param">
            <label class="ctrl-label" for="control-gpu">
              <I name="chip" size={18} />
              {label}
            </label>
            <div class="select-wrap">
              <select
                id="control-gpu"
                name="gpu"
                value={f.gpu}
                onChange={(e) => {
                  const el = e.currentTarget,
                    v = el.value
                  if (v === 'request') el.value = f.gpu
                  update('gpu', v)
                }}
              >
                <option value="all">{t('All GPUs', '全部显卡')}</option>
                <optgroup label={t('By device', '按设备型号')}>
                  {devices.map((id) => (
                    <option key={id} value={id}>
                      {gpus[id][0]} · {vramOf(id, lang)}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={t('By VRAM size', '按独立显存容量')}>
                  {vramSizes.map((v) => (
                    <option value={'vram-' + v} key={v}>
                      {v + ' GB ' + t('cards', '显卡')}
                    </option>
                  ))}
                </optgroup>
                <option value="request">{t('My GPU is missing…', '没找到我的显卡…')}</option>
              </select>
              <I name="chevron" size={17} />
            </div>
          </div>
        )}
        {!guide && numeric('ram', t('Max RAM', '内存上限'), 'ram', 'GB', ramClasses, 4096)}
        {numeric(
          'clip',
          t('Min. length', '最短成片'),
          'film',
          t('sec', '秒'),
          [2, 3, 5, 6, 8, 10, 12, 15, 20, 30, 60],
          600,
        )}
        {numeric(
          'budget',
          t('Time budget', '时间预算'),
          'clock',
          t('min', '分钟'),
          [1, 2, 5, 7, 10, 15, 20, 30, 45, 60, 120],
          1440,
        )}
        {guide && numeric('ram', t('Max RAM', '内存上限'), 'ram', 'GB', ramClasses, 4096)}
        <button
          id="filters-btn"
          class={'btn filters-btn ' + (more || extra ? 'focus' : '')}
          aria-controls="more-filters"
          aria-expanded={more}
          onClick={() => show(!more)}
        >
          <I name="filters" />
          {t('Filters', '筛选')}
          {extra > 0 && <b>{extra}</b>}
        </button>
      </div>
      <div id="more-filters" class="more-filters" hidden={!more}>
        {guide
          ? filter('gpu', t('Hardware', '显卡范围'), [
              ...vramSizes.map((n): [string, string] => [
                'vram-' + n,
                n + ' GB ' + t('cards', '显卡'),
              ]),
              ...devices.map((id): [string, string] => [id, gpus[id][0] + ' · ' + vramOf(id, lang)]),
            ])
          : filter('model', t('Model', '模型'), Object.entries(families))}
        {filter('task', t('Input', '输入'), trans(taskNames))}
        {filter(
          'pixels',
          t('Short side ≥', '短边至少'),
          [...new Set([384, 480, 512, 576, 608, 640, 720, 768, 1024, 1080, 1440, 2160, f.pixels])]
            .filter(Boolean)
            .sort((a, b) => a - b)
            .map((v) => [String(v), v + ' px']),
        )}
        {filter('orientation', t('Format', '画幅'), trans(formats))}
        {filter('load', t('Model load', '模型加载'), trans(loadNames))}
        {filter('engine', t('Runtime', '运行环境'), [
          ['comfy', 'ComfyUI'],
          ['ltx', 'ltx-pipelines'],
        ])}
        <div class="filter-notes">
          <label class="check-field">
            <input
              type="checkbox"
              checked={f.examples}
              onChange={(e) => apply({ ...f, examples: e.currentTarget.checked })}
            />
            {t('Has example or guide', '有示例或教程')}
          </label>
          <label class="check-field">
            <input
              type="checkbox"
              checked={f.samples}
              onChange={(e) => apply({ ...f, samples: e.currentTarget.checked })}
            />
            {t('Has a sample clip', '有成片样例')}
          </label>
          <button
            class="text-btn"
            onClick={() => {
              apply({
                ...empty,
                ...(guide ? { model: f.model } : { gpu: f.gpu }),
                ram: f.ram,
                clip: f.clip,
                budget: f.budget,
              })
            }}
          >
            {t('Clear filters', '清除附加筛选')}
          </button>
        </div>
      </div>
      {!more && extra > 0 && (
        <div class="active-filters" role="group" aria-label={t('Active filters', '已选筛选条件')}>
          {active.map(([key, text]) => (
            <button
              type="button"
              key={key}
              title={t('Remove filter', '移除此条件')}
              onClick={() => apply({ ...f, [key]: empty[key] })}
            >
              <span class="sr-only">{t('Remove ', '移除 ')}</span>
              {text}
              <I name="x" size={14} />
            </button>
          ))}
        </div>
      )}
      <div class="preset-row">
        <div class="presets">
          <span>{guide ? t('Goals', '常用目标') : t('Presets', '常用配置')}</span>
          {options.map(([id, p]) => (
            <button
              aria-pressed={Object.keys(p).every(
                (k) => f[k as keyof Filters] === p[k as keyof Filters],
              )}
              class="preset"
              key={id}
              onClick={() => {
                setManual('')
                apply(p, true)
                show(expand(activeFilters(p).length))
              }}
            >
              {id}
            </button>
          ))}
        </div>
        <div class="query-tools">
          <button class="text-btn muted" title={t('Reset', '重置')} onClick={reset}>
            <I name="reset" size={15} />
            {t('Reset', '重置')}
          </button>
          <Copy
            cls="text-btn"
            value={url}
            title={t('Copy search link', '复制查询链接')}
            label={t('Share search', '分享查询')}
            glyph="chain"
          />
        </div>
      </div>
    </section>
  )
}
