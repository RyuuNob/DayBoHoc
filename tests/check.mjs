import { chromium } from 'playwright'
import { jsPDF } from 'jspdf'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import { preview } from 'vite'
const server = await preview({
  preview: { port: 4198, strictPort: true, host: '127.0.0.1' },
})
const browser = await chromium.launch({
  executablePath: existsSync('/usr/bin/chromium')
    ? '/usr/bin/chromium'
    : undefined,
  args: ['--no-sandbox'],
})
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } })
const errors = []
ctx.on('page', (pg) => {
  pg.on('pageerror', (e) => {
    console.log(e)
    errors.push(e.message)
  })
  pg.on('console', (m) => {
    if (m.type() === 'error') console.log('console', m.text().slice(0, 230))
  })
})
const p = await ctx.newPage()
p.setDefaultTimeout(5000)
const button = (name) => p.getByRole('button', { name, exact: true }).first()
const click = async (name) => button(name).click()
const area = p.locator('.area')
const key = (k) => p.keyboard.press(k)
const shot = async (n) => p.screenshot({ path: 'scratch/' + n + '.png' })
mkdirSync('scratch', { recursive: true })
try {
  await p.goto('http://127.0.0.1:4198/')
  await area.locator('.graph').first().waitFor()
  await p.waitForTimeout(500)
  await shot('main')
  await area.locator('.obj').first().dblclick()
  assert.equal(
    await p.locator('.editing textarea').inputValue(),
    'Hàm số bậc hai',
  )
  await key('Escape')
  await click('Ghi chú')
  await p.locator('.inside textarea').fill('private-123')
  await click('Đóng công cụ')
  const pop = ctx.waitForEvent('page')
  await click('Giảng dạy')
  const student = await pop
  student.setDefaultTimeout(5000)
  await student.locator('.paper').waitFor()
  assert(!(await student.locator('body').innerText()).includes('private-123'))
  await click('Thêm trang')
  await key('Backquote')
  const edit = p.locator('.editing textarea')
  await edit.fill('x_1=ps(-b+can(delta),2a)\n=3')
  await area.locator('.katex .mfrac').first().waitFor()
  await student.locator('.katex .mfrac').first().waitFor()
  await key('Escape')
  await key('F2')
  for (let k of ['MENU', '(−)', '2', '2', '1', '=', '(−)', '5', '=', '6', '='])
    await p
      .locator('.keys')
      .getByRole('button', { name: k, exact: true })
      .click()
  console.log('calc', await p.locator('.lcd').innerText())
  assert.match(await p.locator('.lcd').innerText(), /x1 = 3/)
  await key('ArrowDown')
  assert.match(await p.locator('.lcd').innerText(), /x2 = 2/)
  await click('Hiện cho học sinh')
  await student.locator('.lcd').waitFor()
  await shot('calc')
  await click('Ẩn trên màn hình học sinh')
  await click('Đóng công cụ')
  await click('Hình học')
  await click('Tam giác')
  await p.getByText('Đường cao AH').click()
  const a = area.locator('.shape circle[cursor]').first()
  const rect = await a.boundingBox()
  await p.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2)
  await p.mouse.down()
  await p.mouse.move(rect.x + 68, rect.y + 35, { steps: 10 })
  await p.mouse.up()
  assert.notEqual(await a.getAttribute('cx'), '218')
  await click('Hình chóp')
  await area.locator('.solid').waitFor()
  await click('Mô phỏng')
  await click('Con lắc đơn')
  await click('Chạy')
  await p.waitForTimeout(200)
  await click('Tạm dừng')
  await click('Cú pháp')
  await click('Tạo cú pháp riêng')
  await p.getByPlaceholder('Tên gõ tắt, ví dụ ctv').fill('ctv')
  await p.getByPlaceholder('v=v0+at').fill('v=v0+at')
  await click('Lưu')
  await p.locator('.refitem code').first().waitFor()
  await click('Đóng công cụ')
  await p.waitForTimeout(500)
  await p.reload()
  await area.locator('.solid').waitFor()
  await click('Ghi chú')
  assert.equal(await p.locator('.inside textarea').inputValue(), 'private-123')
  await click('Đóng công cụ')
  console.log('board sync, geometry, notes, shortcuts, reload OK')
  let pdf = new jsPDF()
  pdf.setFontSize(34)
  pdf.text('HOC SINH', 20, 35)
  pdf.addPage()
  pdf.text('Trang 2', 20, 32)
  await p
    .locator('input[accept^=".pdf"]')
    .setInputFiles({
      name: 'sample.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(pdf.output('arraybuffer')),
    })
  await p.locator('.clip img').waitFor({ timeout: 12000 })
  await click('Trang PDF sau')
  await click('Trang PDF trước')
  await click('Nhận diện chữ trên máy')
  await p.waitForFunction(
    () =>
      document.querySelector('.inside textarea') ||
      document
        .querySelector('.inside')
        .innerText.match(/Không đọc được|Chưa đọc được/),
    null,
    { timeout: 30000 },
  )
  await p.waitForTimeout(200)
  console.log('OCR', await p.locator('.inside textarea').inputValue())
  await click('Chèn toàn bộ PDF vào bài')
  await area.locator('.image img').waitFor()
  await p.evaluate(() => (window.print = () => {}))
  await click('Xuất bài giảng')
  await click('In / Lưu PDF')
  await p.locator('.print').waitFor({ state: 'attached' })
  await p.emulateMedia({ media: 'print' })
  await p.pdf({
    path: 'scratch/out.pdf',
    preferCSSPageSize: true,
    printBackground: true,
  })
  await p.emulateMedia({ media: 'screen' })
  await click('Bài giảng mới')
  await p.locator('input[name=name]').fill('Dạy thử')
  await click('Tạo bài giảng')
  await area.locator('.paper').click()
  await key('Backquote')
  await edit.fill('can(x+1)')
  await key('Escape')
  await area.locator('.sqrt').waitFor()
  await key('Control+z')
  assert.equal(await area.locator('.sqrt').count(), 0)
  await key('Control+y')
  await area.locator('.sqrt').waitFor()
  console.log('new lesson + undo/redo OK')
  assert.deepEqual(errors, [])
} catch (e) {
  await shot('failure')
  throw e
} finally {
  await browser.close()
  await server.close()
}
