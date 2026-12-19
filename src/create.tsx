import { useRef, useState } from 'preact/hooks'
import {
  blank,
  editions,
  extraDevices,
  knownHardware,
  engines,
  modes,
  timings,
  personalGPU,
  requestedGPU,
  validate,
} from './receipt.ts'
import type { Draft, Field } from './receipt.ts'
import { fileLimit, parseFile } from './import.ts'
import type { Imported } from './import.ts'
import {
  workflowLink,
  refLink,
  basisNames,
  clipLabel,
  duration,
  families,
  loadNames,
  outcomeNames,
  pick,
  repoURL,
  runIndex,
  taskNames,
} from './core.ts'
import type { Open } from './detail.tsx'
import { I, Out, useText } from './ui.tsx'

export function AddRun({ d, open }: { d?: Draft; open: Open }) {
  const { lang, t } = useText()
  const [data, set] = useState<Draft>({ ...(d || blank) })
  const [imports, setImports] = useState<Imported[]>([])
  const [index, setIndex] = useState(0)
  const [ready, setReady] = useState(false)
  const [drag, setDrag] = useState(false)
  const [status, setStatus] = useState('')
  const [errors, setErrors] = useState<Field[]>([])
  const fileInput = useRef<HTMLInputElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const ticket = useRef(0)
  const selected = imports[index]
  function patch(k: Field, value: string | number) {
    set((current) => ({ ...current, [k]: value, ...(k === 'family' ? { edition: '' } : {}) }))
    if (k === 'outcome') setReady(false)
    setErrors(errors.filter((old) => old !== k))
  }
  function apply(list: Imported[], i: number) {
    const item = list[i]
    const clean = { ...blank, ...item.values }
    if (d?.base && item.source !== 'slip') {
      clean.base = d.base
      clean.family = d.family
      clean.task = d.task
      clean.edition = d.edition
    }
    set(clean)
    setImports(list)
    setIndex(i)
    setErrors([])
    setReady(false)
    setStatus('')
  }
  async function read(file?: File) {
    if (!file) return
    const token = ++ticket.current
    setStatus('')
    try {
      if (file.size > fileLimit) throw new Error('size')
      const files = parseFile(await file.text())
      if (token === ticket.current) apply(files, 0)
    } catch (e) {
      if (ticket.current !== token) return
      setStatus(
        e instanceof Error && e.message === 'size'
          ? t('Choose a JSON file smaller than 8 MiB.', '请选择 8 MiB 以内的 JSON 文件。')
          : t(
              'No supported timing data. Choose ComfyUI history, a benchmark export or a RenderSlip JSON. A workflow alone has no timing.',
              '没有找到可用的计时数据。请选择 ComfyUI 历史、实测导出或 RenderSlip JSON。工作流文件本身没有计时信息。',
            ),
      )
    }
  }
  function num(k: Field, label: string, hint = '', required = false, decimal = false) {
    return (
      <label class="entry">
        <span>
          {label}
          {required && <b> *</b>}
        </span>
        <input
          name={k}
          type="number"
          min="0"
          inputMode={decimal ? 'decimal' : 'numeric'}
          step={decimal ? '0.001' : '1'}
          placeholder={hint || t('Optional', '选填')}
          value={data[k] || ''}
          aria-invalid={errors.includes(k)}
          required={required}
          onInput={(e) => patch(k, e.currentTarget.valueAsNumber || 0)}
        />
      </label>
    )
  }
  function choose(k: Field, label: string, options: [string, string][], required = false) {
    return (
      <label class="entry">
        <span>
          {label}
          {required && <b> *</b>}
        </span>
        <select
          name={k}
          value={data[k]}
          required={required}
          aria-invalid={errors.includes(k)}
          onChange={(e) => patch(k, e.currentTarget.value)}
        >
          {options.map(([key, value]) => (
            <option key={key} value={key}>
              {value}
            </option>
          ))}
        </select>
      </label>
    )
  }
  const pairs = (o: Record<string, string[]>): [string, string][] =>
    Object.entries(o).map(([k, v]) => [k, pick(lang, v)])
  const isOK = data.outcome === 'ok'
  const base = runIndex.get(data.base)
  return (
    <form
      class="modal-body create-form"
      noValidate
      ref={form}
      onSubmit={(e) => {
        e.preventDefault()
        const list = validate(data)
        setErrors(list)
        if (list.length) {
          ;(form.current?.elements.namedItem(list[0]) as HTMLElement)?.focus()
          return
        }
        if (!ready) {
          ;(form.current?.elements.namedItem('confirm') as HTMLElement)?.focus()
          return
        }
        open({ type: 'personal', d: data })
      }}
    >
      <p class="paragraph">
        {t(
          'Enter a result or import local data. Only numbers and predefined choices appear on a slip. The file stays on this device.',
          '手动填写或导入本机数据。小票只显示数值和预设选项，原始文件留在本机。',
        )}
      </p>
      <div
        class={'drop-zone ' + (drag ? 'hover' : '')}
        onDragOver={(e) => {
          e.preventDefault()
          setDrag(true)
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDrag(false)
          void read(e.dataTransfer?.files[0])
        }}
      >
        <input
          type="file"
          accept="application/json,.json"
          hidden
          ref={fileInput}
          aria-label={t('Local JSON', '本地 JSON')}
          onChange={(e) => {
            void read(e.currentTarget.files?.[0])
            e.currentTarget.value = ''
          }}
        />
        <button class="text-btn" type="button" onClick={() => fileInput.current?.click()}>
          <I name="upload" />
          {t('Choose or drop JSON', '选择或拖入 JSON')}
        </button>
        <small>
          {t(
            'ComfyUI history, comfyui-benchmark or RenderSlip · up to 8 MiB',
            'ComfyUI 历史、comfyui-benchmark、RenderSlip，最大 8 MiB',
          )}
        </small>
      </div>
      <details class="how-import">
        <summary>{t('How do I get a history file?', '怎样获取历史文件？')}</summary>
        <p>
          {t(
            'On the same machine as your own ComfyUI server, open',
            '在运行自己 ComfyUI 的电脑上，打开',
          )}{' '}
          <code>http://127.0.0.1:8188/history?max_items=10</code>
          {t(
            ' in a browser, save the JSON, then drop it above. The raw file can contain private prompts and paths. Never post it. For offline use, open the standalone release first.',
            '，把 JSON 保存在本机，拖进上方区域。原文件可能有私密提示词和路径，请勿公开。也可以先打开离线版操作。',
          )}
        </p>
        <Out href={repoURL + '/blob/main/docs/import.md'}>{t('Supported formats', '支持的格式')}</Out>
      </details>
      {status && (
        <p role="alert" class="red">
          {status}
        </p>
      )}
      {imports.length > 1 && (
        <label class="entry">
          <span>{t('Pick a run (last entries first)', '选择记录（末尾记录在前）')}</span>
          <select value={index} onChange={(e) => apply(imports, Number(e.currentTarget.value))}>
            {imports.map(({ values: v }, i) => (
              <option value={i} key={i}>
                {'#' +
                  (i + 1) +
                  ' / ' +
                  pick(lang, outcomeNames[v.outcome!]) +
                  ' / ' +
                  duration(v.seconds, lang) +
                  (v.width ? ' / ' + v.width + '×' + v.height : '')}
              </option>
            ))}
          </select>
        </label>
      )}
      {selected && (
        <div class="notice" role="status">
          <I name="info" />
          <div>
            {selected.source === 'slip'
              ? t(
                  'Local slip loaded. Check the values before sharing.',
                  '已加载个人小票，请在分享前检查。',
                )
              : t(
                  'Check GPU, model, input and final size. A completed graph may still use cached outputs. Model load is left unknown.',
                  '请检查显卡、模型、输入和最终尺寸。图执行完毕也可能复用缓存，冷热状态留作未知。',
                )}
            {selected.cached !== undefined &&
              ' ' + t('Cached nodes', '缓存节点数') + ' ' + selected.cached}
            {selected.noSampling && (
              <strong>
                {' '}
                {t(
                  'No fresh sampling detected. Do not post cache hits as new runs.',
                  '没有识别到新的采样，请勿将缓存命中当作新一轮生成。',
                )}
              </strong>
            )}
          </div>
        </div>
      )}
      {base && (
        <div class="notice">
          <I name="info" />
          <div>
            {t('Starting from', '参考')} <b>{base.id}</b> {clipLabel(base, lang)}.{' '}
            {t(
              'Check your own settings, then enter your observed result.',
              '核对实际参数，填写自己的结果。',
            )}{' '}
            <Out href={refLink(base)}>{t('Source', '原文')}</Out>{' '}
            {workflowLink(base) && <Out href={workflowLink(base)}>{t('Example', '示例')}</Out>}
          </div>
        </div>
      )}
      <fieldset>
        <legend>{t('Hardware & workflow', '硬件与工作流')}</legend>
        <div class="form-grid">
          {choose(
            'gpu',
            t('GPU', '显卡'),
            [
              ['', t('Select your GPU', '请选择显卡')],
              ...personalGPU.map((k): [string, string] => [
                k,
                knownHardware[k][0] +
                  ' / ' +
                  (knownHardware[k][1] ? knownHardware[k][1] + ' GB' : t('Unified', '统一内存')),
              ]),
            ],
            true,
          )}
          {num('ram', t('System RAM (GB)', '内存 (GB)'))}
          {choose('family', t('Model family', '模型系列'), Object.entries(families))}
          {choose('edition', t('Model version', '模型版本'), [
            ['', t('Unspecified', '未注明')],
            ...editions[data.family].map((s): [string, string] => [s, s]),
          ])}
          {choose('task', t('Input', '输入类型'), pairs(taskNames))}
          {choose(
            'mode',
            t('Main setting', '主要设置'),
            modes.map((k) => [k, k === 'unspecified' ? t('Unspecified', '未注明') : k]),
          )}
          {choose(
            'engine',
            t('Runtime', '运行环境'),
            engines.map((k) => [k, k === 'Other' ? t('Other', '其他') : k]),
          )}
          {choose('load', t('Model loading', '模型加载状态'), pairs(loadNames))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{t('Output or target', '输出或目标')}</legend>
        <div class="form-grid three">
          {num('width', t('Width (px)', '宽度 (px)'), '1024', true)}
          {num('height', t('Height (px)', '高度 (px)'), '576', true)}
          {num('clip', t('Clip (seconds)', '时长 (秒)'), '10', true, true)}
          {num('frames', t('Frames', '帧数'))}
          {num('fps', t('FPS', '帧率'), '', false, true)}
          {num('steps', t('Steps', '采样步数'))}
        </div>
        {data.frames > 0 && data.fps > 0 && (
          <button
            class="text-btn"
            type="button"
            onClick={() => patch('clip', +(data.frames / data.fps).toFixed(3))}
          >
            {t('Use frames ÷ FPS', '按帧数和帧率换算')} → {+(data.frames / data.fps).toFixed(3)} s
          </button>
        )}
      </fieldset>
      <fieldset>
        <legend>{t('Measurement', '实测结果')}</legend>
        <div class="form-grid">
          {choose('outcome', t('Outcome', '结果'), pairs(outcomeNames))}
          {num(
            'seconds',
            isOK
              ? t('Render time (s)', '生成用时 (秒)')
              : t('Time before stop (s)', '停止前用时 (秒)'),
            isOK ? '650.96' : '',
            isOK,
            true,
          )}
          {num('peak', t('Peak VRAM (GB)', '显存峰值 (GB)'), ' ', false, true)}
          {isOK &&
            choose(
              'timing',
              t('Timing scope', '计时口径'),
              timings.map((k) => [k, pick(lang, basisNames[k])]),
            )}
        </div>
      </fieldset>
      <label class="check-field">
        <input
          type="checkbox"
          name="confirm"
          checked={ready}
          onChange={(e) => setReady(e.currentTarget.checked)}
        />
        {isOK
          ? t(
              'I checked that a new clip finished and this time includes more than sampling alone.',
              '我确认生成了新视频，用时包含采样之外的执行过程。',
            )
          : t(
              'I checked this failure or cancellation against the actual run.',
              '我已核对这次失败或中止的实际情况。',
            )}
      </label>
      {errors.length > 0 && (
        <p class="red" role="alert">
          {t(
            'Check the marked fields. Enter positive values with at most three decimal places.',
            '请检查标记字段，输入有效正数，最多保留三位小数。',
          )}
        </p>
      )}
      <div class="actions foot-actions">
        <button class="btn primary" type="submit" disabled={!ready}>
          {t('Preview my slip', '预览我的小票')}
        </button>
        <button type="button" class="text-btn" onClick={() => open({ type: 'request' })}>
          {t('Missing GPU or model?', '缺少显卡或模型？')}
        </button>
      </div>
    </form>
  )
}

export function Request({ open }: { open: Open }) {
  const { t } = useText()
  const [id, set] = useState('')
  return (
    <div class="modal-body">
      <p class="paragraph">
        {t(
          'These cards have no indexed run yet. Log a personal result or request a measurement. A similar VRAM size alone cannot tell you how fast your card will be.',
          '以下显卡暂时没有已收录的实测。可以自己记录一次，或在 GitHub 发起实测请求。显存容量相同不能说明速度相同。',
        )}
      </p>
      <label class="entry">
        <span>{t('GPU', '显卡')}</span>
        <select value={id} onChange={(e) => set(e.currentTarget.value)}>
          <option value="">{t('Another GPU or model', '其他显卡或模型')}</option>
          {Object.entries(extraDevices).map(([k, [name, v]]) => (
            <option key={k} value={k}>
              {name} / {v} GB
            </option>
          ))}
        </select>
      </label>
      <div class="actions foot-actions">
        {id && (
          <button
            class="btn primary"
            onClick={() => open({ type: 'create', d: { ...blank, gpu: id } })}
          >
            {t('Add my run', '记录我的实测')}
          </button>
        )}
        <Out cls="btn" href={id ? requestedGPU(id) : repoURL + '/issues/new?template=request.yml'}>
          {t('Open GitHub draft', '在 GitHub 打开草稿')}
        </Out>
      </div>
    </div>
  )
}
