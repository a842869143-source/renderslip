import { createContext } from 'preact'
import type { ComponentChildren } from 'preact'
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { say, publicSite } from './core.ts'
import type { Lang } from './core.ts'

// The web build resolves assets relative to the project root, including on a GitHub project subpath.
// A single-file release instead embeds the graphics, styles, font, catalogue and application code.
declare const __BANNER__: string
declare const __BASECAMP__: string
declare const __MARK__: string
export const offline = location.protocol === 'file:'
export const assetRoot =
  document.querySelector<HTMLMetaElement>('meta[name="asset-root"]')?.content || './'
export const home = offline ? publicSite : new URL(assetRoot, location.href).href
export const icon = __MARK__ || home + 'icon.svg'
export const graphic = __BANNER__ || home + 'expedition.webp'
export const camp = __BASECAMP__ || home + 'basecamp.webp'
export const Language = createContext<Lang>('en')
export function useText() {
  const lang = useContext(Language)
  return { lang, t: (a: string, b: string) => say(lang, a, b) }
}
const appearanceKey = 'renderslip:theme'
const systemTheme = matchMedia('(prefers-color-scheme: dark)')

function getAppearance() {
  try {
    const value = localStorage.getItem(appearanceKey)
    if (value === 'dark' || value === 'light') return value
  } catch {
    // File URLs and private windows can limit storage access.
  }
  return undefined
}

export function Appearance() {
  const { t } = useText()
  const [choice, setChoice] = useState(getAppearance)
  const [systemDark, setSystemDark] = useState(systemTheme.matches)
  const dark = choice === 'dark' || (!choice && systemDark)
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? '#131517' : '#f7f8f9')
  }, [dark])
  useEffect(() => {
    const update = () => setSystemDark(systemTheme.matches)
    systemTheme.addEventListener('change', update)
    return () => systemTheme.removeEventListener('change', update)
  }, [])
  const label = dark ? t('Use light theme', '切换到浅色') : t('Use dark theme', '切换到深色')
  function switchTheme() {
    const next = dark ? 'light' : 'dark'
    setChoice(next)
    try {
      localStorage.setItem(appearanceKey, next)
    } catch {
      // Keep the selection in memory for this tab.
    }
  }
  return (
    <button class="icon-btn theme" onClick={switchTheme} aria-label={label} title={label}>
      <I name={dark ? 'sun' : 'moon'} size={19} />
    </button>
  )
}

const paths = {
  chart: 'M3 20h18M5 16v-4m5 4V5m5 11V9m5 7V3',
  compass: 'M2.5 12a9.5 9.5 0 1 1 19 0 9.5 9.5 0 1 1-19 0ZM16 8l-2.4 5.6L8 16l2.4-5.6Z',
  sheet: 'M4 3h16v18H4zM4 9h16M4 15h16M10 9v12',
  stack: 'm12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
  database: 'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0Zm0 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
  ticket: 'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4ZM15 5v2m0 4v2m0 4v2',
  minus: 'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9Zm-13 0h8',
  stop: 'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9ZM9 9l6 6m0-6-6 6',
  forward: 'M4 12h16m-6-6 6 6-6 6',
  moon: 'M20.7 14.3A9.2 9.2 0 0 1 9.7 3.2a9 9 0 1 0 11 11.1Z',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19',
  plus: 'M12 5v14M5 12h14',
  chevron: 'm6 9 6 6 6-6',
  right: 'm9 5 7 7-7 7',
  back: 'M20 12H4m6-6-6 6 6 6',
  link: 'm10 13 4-4m-5 0-3 3a4.2 4.2 0 0 0 6 6l3-3m-6-6 3-3a4.2 4.2 0 0 1 6 6l-3 3',
  chain: 'm9 15 6-6M8 9l-3 3a5 5 0 0 0 7 7l3-3M9 8l3-3a5 5 0 0 1 7 7l-3 3',
  outbound: 'M14 4h6v6m0-6L10 14m0-9H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5',
  chip: 'M6 5h12q1 0 1 1v12q0 1-1 1H6q-1 0-1-1V6q0-1 1-1ZM9 9h6v6H9ZM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  ram: 'M2 6h20v10h-2v2H4v-2H2ZM6 10v2m4-2v2m4-2v2m4-2v2M5 16h14',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 1 0 0 18ZM12 7v5l3 2',
  film: 'M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm3 0v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4',
  check: 'm5 12 4 4 10-10',
  done: 'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9ZM8 12l3 3 5-6',
  x: 'M6 6l12 12m0-12L6 18',
  reset: 'M4 10a8.2 8.2 0 1 1 1.6 7M4 4v6h6',
  filters:
    'M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm6 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z',
  compare: 'M3 6h7v12H3Zm11 0h7v12h-7Z',
  share:
    'M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm12-7a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm0 14a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM8.7 10.5l6.6-4M8.7 13.5l6.6 4',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4',
  upload: 'M12 15V3m-5 5 5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4',
  copy: 'M10 9h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1ZM5 15H4V4h11v1',
  book: 'M12 6Q8 3 3 5v14q5-2 9 1 4-3 9-1V5q-5-2-9 1Zm0 0v14',
  play: 'M6 4v16l14-8Z',
  info: 'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9Zm-9 4v-5m0-4v.3',
  alert: 'M11 4Q12 2 13 4l9 15q.5 1-1 1H3q-1.5 0-1-1ZM12 9v4m0 3v.3',
  shield: 'M12 2 4 5v6q0 7 8 11 8-4 8-11V5Zm-4 9 3 3 5-6',
  sort: 'M8 5v14m-4-4 4 4 4-4M16 19V5m-4 4 4-4 4 4',
  language: 'M2 5h11M7 2v3M4 8q1 4 7 7M11 5Q9 13 2 16m10 5 5-12 5 12m-8-4h6',
  star: 'M12 2l3.1 6.2L22 9.3l-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1.1Z',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  list: 'M9 5h12M9 12h12M9 19h12M3 5h1m-1 7h1m-1 7h1',
  git: 'M12 2.8a9.45 9.45 0 0 0-3 18.4c.48.09.65-.2.65-.46v-1.8c-2.68.58-3.25-1.15-3.25-1.15-.44-1.11-1.07-1.4-1.07-1.4-.88-.6.07-.6.07-.6.96.07 1.47 1 1.47 1 .86 1.46 2.25 1.04 2.8.8.1-.62.34-1.04.6-1.28-2.13-.24-4.38-1.07-4.38-4.74 0-1.05.38-1.9.99-2.57-.1-.24-.43-1.22.1-2.55 0 0 .8-.25 2.64.98A9 9 0 0 1 12 7.1c.82 0 1.62.1 2.4.33 1.84-1.23 2.64-.98 2.64-.98.52 1.33.2 2.31.1 2.55.6.67.99 1.52.99 2.57 0 3.68-2.26 4.5-4.4 4.74.34.29.65.88.65 1.78v2.65c0 .26.18.55.67.46A9.45 9.45 0 0 0 12 2.8Z',
}
export type Glyph = keyof typeof paths
export function I({ name, size = 18 }: { name: Glyph; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={name === 'git' ? 'currentColor' : 'none'}
      stroke="currentColor"
      stroke-width={name === 'git' ? 0.7 : 1.7}
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
export function Out({
  href,
  children,
  cls = '',
  arrow = true,
}: {
  href: string
  children: ComponentChildren
  cls?: string
  arrow?: boolean
}) {
  return (
    <a class={cls} href={href} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
      {children}
      {arrow && <I name="outbound" size={15} />}
    </a>
  )
}

export function Dialog({
  children,
  close,
  title,
  style = '',
}: {
  children: ComponentChildren
  close: () => void
  title: string
  style?: string
}) {
  const { t } = useText()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!,
      previous = document.activeElement as HTMLElement | null
    el.showModal()
    document.documentElement.classList.add('locked')
    return () => {
      el.close()
      document.documentElement.classList.remove('locked')
      previous?.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      class={'dialog ' + style}
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const b = e.currentTarget.getBoundingClientRect()
          if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
            close()
        }
      }}
    >
      <div class="modal-head">
        <h2 id="modal-title">{title}</h2>
        <button class="icon-btn muted" type="button" onClick={close} aria-label={t('Close', '关闭')}>
          <I name="x" size={22} />
        </button>
      </div>
      {children}
    </dialog>
  )
}
export function Copy({
  value,
  label,
  glyph = 'copy',
  cls = 'btn',
  title,
}: {
  value: string
  label: string
  glyph?: Glyph
  cls?: string
  title?: string
}) {
  const { t } = useText()
  const [copiedValue, set] = useState<string | null>(null)
  const copied = copiedValue === value
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      const el = document.createElement('textarea')
      el.value = value
      el.style.cssText = 'position:fixed;top:10px;left:10px;height:1px;width:1px;opacity:0'
      const parent = document.querySelector('dialog[open]') || document.body
      parent.append(el)
      el.select()
      let ok = false
      try {
        ok = document.execCommand('copy')
      } catch {
        /* manual fallback below */
      }
      el.remove()
      if (!ok) {
        window.prompt(t('Copy the text below', '复制以下内容'), value)
        return
      }
    }
    set(value)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => set(null), 1900)
  }
  return (
    <button class={cls + (copied ? ' copied' : '')} type="button" title={title} onClick={copy}>
      <I name={copied ? 'check' : glyph} size={17} />
      <span aria-live="polite">{copied ? t('Copied', '已复制') : label}</span>
    </button>
  )
}
