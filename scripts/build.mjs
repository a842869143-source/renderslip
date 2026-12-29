import { build, transform } from 'esbuild'
import { Resvg } from '@resvg/resvg-js'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { createHash } from 'node:crypto'
import { comparisons, comparisonURL } from '../src/comparisons.ts'
import { pairCard } from '../src/pairart.ts'
import {
  authorOf,
  clipLabel,
  variantTitle,
  sizeOf,
  familyTitle,
  gpus,
  publicSite,
  refLink,
  runURL,
  runs,
  sources,
  timeLabel,
  asOf,
} from '../src/core.ts'
import { badge, card } from '../src/art.ts'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = join(root, 'dist')
const read = (path) => readFile(join(root, path))
async function write(path, data) {
  const target = join(dist, path)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, data)
}
const escaped = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const fontPath = 'node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2'
const [font, mark, illustration, basecamp, css, guideCSS, metadata, records] = await Promise.all(
  [
    fontPath,
    'public/icon.svg',
    'public/expedition.webp',
    'public/basecamp.webp',
    'src/style.css',
    'src/guide.css',
    'data/catalog.json',
    'data/runs.json',
  ].map(read),
)
const contentHash = (data) => createHash('sha256').update(data).digest('hex').slice(0, 12)
const toURI = (mime, data) => 'data:' + mime + ';base64,' + data.toString('base64')
const quick = process.argv.includes('--quick')
const style = (
  await transform(css.toString() + '\n' + guideCSS.toString(), {
    loader: 'css',
    minify: true,
    target: 'es2022',
  })
).code
const js = async (single) => {
  const bundle = await build({
    absWorkingDir: root,
    entryPoints: ['src/main.tsx'],
    charset: 'utf8',
    platform: 'browser',
    format: 'iife',
    bundle: true,
    minify: true,
    target: ['es2022'],
    legalComments: 'inline',
    write: false,
    define: {
      __BANNER__: JSON.stringify(single ? toURI('image/webp', illustration) : ''),
      __BASECAMP__: JSON.stringify(single ? toURI('image/webp', basecamp) : ''),
      __MARK__: JSON.stringify(single ? toURI('image/svg+xml', mark) : ''),
    },
  })
  return bundle.outputFiles[0].text
}
const app = await js(false)
const notices = (
  await Promise.all(
    ['preact', 'uqr', '@fontsource-variable/manrope'].map(
      async (name) => name + '\n' + (await read('node_modules/' + name + '/LICENSE')).toString(),
    ),
  )
).join('\n\n')
const buildHash = contentHash(style + app)
function summary(r) {
  const clip = r.outcome === 'ok' ? clipLabel(r, 'en') : 'target ' + clipLabel(r, 'en')
  return [
    gpus[r.gpu][0],
    familyTitle(r),
    variantTitle(r),
    sizeOf(r),
    clip,
    r.steps ? r.steps + ' steps' : '',
    timeLabel(r, 'en'),
    authorOf(r),
  ]
    .filter(Boolean)
    .join(' · ')
}
function page(r, single = '', c) {
  const base = r || c ? '../../' : './'
  const url = c ? comparisonURL(c.pair, 'en') : r ? runURL(r, 'en') : publicSite
  const title = c
    ? c.title[0] + ' · RenderSlip'
    : r
      ? [gpus[r.gpu][0], familyTitle(r), timeLabel(r, 'en'), 'RenderSlip'].join(' · ')
      : 'RenderSlip — Can my GPU render it?'
  const desc = c
    ? c.pair.map(summary).join(' / ')
    : r
      ? summary(r) + '. See the original report and timing conditions.'
      : 'Find measured AI video workflows for your GPU, clip length and time budget. Compare ' +
        runs.length +
        ' public records, check failures and share a result without uploading logs.'
  const preview = r || c ? url + 'preview.png' : publicSite + 'cover.png'
  const jsCode = single
    ? '<script>' + single.replaceAll(/<\\?\/script/gi, '<\\/script') + '</script>'
    : '<script defer src="' + base + 'app.js?v=' + buildHash + '"></script>'
  const styleCode = single
    ? '<style>' + style.replaceAll('manrope.woff2', toURI('font/woff2', font)) + '</style>'
    : '<link rel="preload" as="font" href="' +
      base +
      'manrope.woff2" type="font/woff2" crossorigin><link rel="stylesheet" href="' +
      base +
      'app.css?v=' +
      buildHash +
      '">'
  const preload =
    single || r || c ? '' : '<link rel="preload" as="image" href="' + base + 'expedition.webp">'
  // A history change to /r/.../ must not re-resolve a page-relative favicon.
  const image = toURI('image/svg+xml', mark)
  const dataHint = c
    ? '<p>' +
      escaped(c.note[0]) +
      '</p>' +
      c.pair
        .map((v) => '<p><a href="' + base + 'r/' + v.id + '/">' + escaped(summary(v)) + '</a></p>')
        .join('')
    : r
      ? '<a rel="noreferrer" href="' +
        escaped(refLink(r)) +
        '">Source · ' +
        escaped(authorOf(r)) +
        '</a>'
      : '<a href="' +
        base +
        'data/runs.json">View the records</a>' +
        comparisons
          .map((k) => '<p><a href="c/' + k.slug + '/">' + escaped(k.title[0]) + '</a></p>')
          .join('')
  const rules =
    "default-src 'none'; img-src 'self' data: blob:; script-src " +
    (single ? "'unsafe-inline'" : "'self'") +
    "; style-src 'self' 'unsafe-inline'; font-src 'self' data:; base-uri 'none'; form-action 'none';" +
    (single ? " connect-src 'none';" : '')
  return (
    '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' +
    '<meta http-equiv="Content-Security-Policy" content="' +
    rules +
    '"><meta name="referrer" content="no-referrer">' +
    '<meta name="asset-root" content="' +
    base +
    '"><meta name="theme-color" content="#f7f8f9">' +
    '<title>' +
    escaped(title) +
    '</title><meta name="description" content="' +
    escaped(desc) +
    '">' +
    '<link rel="canonical" href="' +
    url +
    '"><link rel="icon" type="image/svg+xml" href="' +
    image +
    '">' +
    '<meta property="og:type" content="website"><meta property="og:site_name" content="RenderSlip">' +
    '<meta property="og:title" content="' +
    escaped(title) +
    '"><meta property="og:description" content="' +
    escaped(desc) +
    '">' +
    '<meta property="og:url" content="' +
    url +
    '"><meta property="og:image" content="' +
    preview +
    '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' +
    '<meta name="twitter:card" content="summary_large_image">' +
    preload +
    styleCode +
    '</head><body>' +
    '<div id="app"><noscript><main class="wrap"><h1>' +
    escaped(title) +
    '</h1><p>' +
    escaped(desc) +
    '</p><p>Enable JavaScript for local filtering and sharing. 请开启 JavaScript 使用本地筛选与分享。</p>' +
    (single ? '' : dataHint) +
    '</main></noscript></div>' +
    jsCode +
    (single ? '<!-- Third party licenses\n' + notices.replaceAll('--', '- -') + '\n-->' : '') +
    '</body></html>'
  )
}
const png = (svg) =>
  new Resvg(svg, {
    font: { defaultFontFamily: process.platform === 'win32' ? 'Arial' : 'DejaVu Sans' },
  })
    .render()
    .asPng()
await Promise.all([
  write('.nojekyll', ''),
  write('index.html', page()),
  write('app.css', style),
  write('app.js', app),
  write('manrope.woff2', font),
  write('expedition.webp', illustration),
  write('basecamp.webp', basecamp),
  write('icon.svg', mark),
  write('licenses.txt', notices),
  write('data/catalog.json', metadata),
  write('data/runs.json', records),
  write('cover.png', await read('public/cover.png')),
  write(
    'sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      [
        publicSite,
        ...runs.map((r) => runURL(r, 'en')),
        ...comparisons.map((c) => comparisonURL(c.pair, 'en')),
      ]
        .map((u) => '<url><loc>' + u + '</loc><lastmod>' + asOf + '</lastmod></url>')
        .join('') +
      '</urlset>',
  ),
  write(
    '404.html',
    '<!doctype html><html lang="en"><meta charset="utf-8"><title>RenderSlip</title><h1>Record not found</h1><a href="' +
      publicSite +
      '">Open RenderSlip · 回到实测库</a></html>',
  ),
])
for (const r of runs) {
  if (!/^[a-z0-9-]+$/.test(r.id) || !Object.hasOwn(sources, r.src))
    throw new Error('Invalid catalogue entry')
  const dir = 'r/' + r.id + '/'
  await write(dir + 'index.html', page(r))
  await write('badges/' + r.id + '.svg', badge(r))
  if (!quick) await write(dir + 'preview.png', png(card(r, 'en', runURL(r, 'en'))))
}
for (const c of comparisons) {
  const dir = 'c/' + c.slug + '/'
  await write(dir + 'index.html', page(undefined, '', c))
  if (!quick)
    await write(dir + 'preview.png', png(pairCard(c.pair, 'en', comparisonURL(c.pair, 'en'))))
}
if (!quick) await write('renderslip.html', page(undefined, await js(true)))
console.log(
  'Built ' +
    runs.length +
    ' result pages, ' +
    comparisons.length +
    ' comparisons and badges for ' +
    Object.keys(sources).length +
    ' reports' +
    (quick ? ' (quick build)' : ', including social images and offline app.'),
)
