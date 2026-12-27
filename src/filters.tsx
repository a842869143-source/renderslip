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
import type { Filters } from './core.ts'
import { I, useText, Copy } from './ui.tsx'
import type { Glyph } from './ui.tsx'
import type { Open } from './detail.tsx'

type Choices = [string, string][]
export function controlsActive(f: Filters) {
  return [
    f.task !== 'all',
    f.model !== 'all',
    f.pixels > 0,
    f.load !== 'all',
    f.examples,
    f.engine !== 'all',
    f.orientation !== 'all',
  ].filter(Boolean).length
}
export function Controls({
  f,
  apply,
  open,
  library,
  url,
  keyword,
  searchText,
}: {
  f: Filters
  apply: (v: Filters, clear?: boolean) => void
  open: Open
  library: boolean
  url: string
  keyword: string
  searchText: (s: string) => void
}) {
  const { lang, t } = useText()
  const [more, show] = useState(controlsActive(f) > 0)
  const [manual, setManual] = useState('')
  const extra = controlsActive(f)
  const any = t('Any', '不限')
  const reset = () => {
    apply(library ? empty : initial, true)
    show(false)
    setManual('')
  }
  const label = t('Graphics card', '显卡型号')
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
    if (key === 'gpu') data.ram = 0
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
        {numeric('ram', t('Max RAM', '内存上限'), 'ram', 'GB', ramClasses, 4096)}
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
        {filter('model', t('Model', '模型'), Object.entries(families))}
        {filter('task', t('Input', '输入'), trans(taskNames))}
        {filter(
          'pixels',
          t('Short side ≥', '短边至少'),
          [...new Set([384, 480, 512, 576, 608, 640, 720, 768, 1024, 1080, 1440, 2160, f.pixels])]
            .filter(Boolean)
            .sort((a, b) => a - b)
            .map((v) => [String(v), v + ' px']),
        )}
        {filter(
          'orientation',
          t('Format', '画幅'),
          trans({
            portrait: ['Portrait', '竖屏'],
            landscape: ['Landscape', '横屏'],
            square: ['Square', '方形'],
          }),
        )}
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
          <button
            class="text-btn"
            onClick={() => {
              apply({ ...empty, gpu: f.gpu, ram: f.ram, clip: f.clip, budget: f.budget })
            }}
          >
            {t('Clear filters', '清除附加筛选')}
          </button>
        </div>
      </div>
      <div class="preset-row">
        <div class="presets">
          <span>{t('Presets', '常用配置')}</span>
          {presets.map(([id, p]) => (
            <button
              aria-pressed={Object.keys(p).every(
                (k) => f[k as keyof Filters] === p[k as keyof Filters],
              )}
              class="preset"
              key={id}
              onClick={() => {
                setManual('')
                apply(p, true)
                show(controlsActive(p) > 0)
              }}
            >
              {gpus[id][0].replace('RTX ', '')}
              {id === '5090' ? ' · 4K' : ''}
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
