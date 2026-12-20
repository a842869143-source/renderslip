import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { watch } from 'node:fs'
const root = fileURLToPath(new URL('../dist', import.meta.url))
const port = Number(process.env.PORT || 4173)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.xml': 'application/xml',
  '.json': 'application/json',
  '.txt': 'text/plain',
  '.png': 'image/png',
  '.webp': 'image/webp',
}
let busy = false,
  dirty = false
async function build() {
  if (busy) {
    dirty = true
    return
  }
  busy = true
  const child = spawn(process.execPath, ['scripts/build.mjs', '--quick'], { stdio: 'inherit' })
  await new Promise((resolve) => child.on('close', resolve))
  busy = false
  if (dirty) {
    dirty = false
    await build()
  }
}
if (process.argv.includes('--watch')) {
  await build()
  for (const dir of ['src', 'public', 'data']) watch(dir, () => void build())
}
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1')
    const path = decodeURIComponent(url.pathname)
    const rel = path.replace(/^\/renderslip(?=\/|$)/, '').replace(/^\//, '')
    let target = resolve(root, rel)
    if (!target.startsWith(root + sep) && target !== root) throw new Error('outside')
    if ((await stat(target)).isDirectory()) {
      if (!path.endsWith('/')) {
        res.writeHead(308, { Location: './' + path.split('/').pop() + '/' + url.search })
        res.end()
        return
      }
      target = resolve(target, 'index.html')
    }
    const data = await readFile(target)
    res.writeHead(200, {
      'Content-Type': types[extname(target)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    })
    res.end(data)
  } catch {
    res.writeHead(404)
    res.end('Not found')
  }
}).listen(port, '127.0.0.1', () =>
  console.log('RenderSlip http://127.0.0.1:' + port + '/renderslip/'),
)
