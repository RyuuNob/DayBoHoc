import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { existsSync, readFileSync } from 'node:fs'
import { extname } from 'node:path'
import assert from 'node:assert/strict'
const serve = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
  if (!path.startsWith('/DayBoHoc/') || path.includes('..'))
    return res.writeHead(404).end()
  const f = 'docs/' + (path.slice('/DayBoHoc/'.length) || 'index.html')
  if (!existsSync(f)) return res.writeHead(404).end()
  res.setHeader(
    'Content-Type',
    {
      '.js': 'text/javascript',
      '.mjs': 'text/javascript',
      '.html': 'text/html',
      '.css': 'text/css',
      '.svg': 'image/svg+xml',
      '.woff2': 'font/woff2',
    }[extname(f)] || 'application/octet-stream',
  )
  res.end(readFileSync(f))
})
await new Promise((r) => serve.listen(0, '127.0.0.1', r))
const browser = await chromium.launch({
  executablePath: existsSync('/usr/bin/chromium')
    ? '/usr/bin/chromium'
    : undefined,
  args: ['--no-sandbox'],
})
try {
  const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    }),
    p = await ctx.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await p.goto('http://127.0.0.1:' + serve.address().port + '/DayBoHoc/')
  await p.locator('.area .paper .katex').first().waitFor()
  await p.waitForFunction(() => !!navigator.serviceWorker.controller, null, {
    timeout: 12000,
  })
  await ctx.setOffline(true)
  await p.reload()
  await p.locator('.area .graph').first().waitFor()
  await p.waitForTimeout(850)
  await p.screenshot({ path: 'scratch/board.png' })
  await p.keyboard.press('F2')
  async function keys(list, want) {
    for (const k of list)
      await p
        .locator('.keys')
        .getByRole('button', { name: k, exact: true })
        .click()
    const txt = await p.locator('.lcd').innerText()
    assert.ok(txt.includes(want), txt + ' expected ' + want)
  }
  await keys(['sin', '3', '0', ')', '='], '0.5')
  await keys(['AC', '1', '÷', '3', '=', 'S⇔D'], '1/3')
  await keys(
    [
      'MENU',
      '(−)',
      '2',
      '4',
      '1',
      '=',
      '(−)',
      '1',
      '0',
      '=',
      '3',
      '5',
      '=',
      '(−)',
      '5',
      '0',
      '=',
      '2',
      '4',
      '=',
    ],
    'x1 = 4',
  )
  await keys(
    [
      'MENU',
      '(−)',
      '1',
      '2',
      '1',
      '=',
      '1',
      '=',
      '5',
      '=',
      '1',
      '=',
      '(−)',
      '1',
      '=',
      '1',
      '=',
    ],
    'x = 3',
  )
  await keys(['MENU', '7', '2', '1', '=', '2', '=', '0', '.', '5', '='], '0.5')
  await keys(['AC', '√', '9', '='], '3')
  assert.deepEqual(errors, [])
  console.log('Project path, offline reload, calculator checks OK')
} finally {
  await browser.close()
  serve.close()
}
