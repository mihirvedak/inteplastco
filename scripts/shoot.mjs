import { chromium } from 'playwright-core'

const shots = process.argv.slice(2)
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
page.on('pageerror', (e) => errors.push(String(e)))

await page.goto('http://localhost:5173', { waitUntil: 'networkidle' })
await page.waitForTimeout(4500)

async function snap(name) {
  await page.screenshot({ path: `/tmp/shots/${name}.png` })
  console.log('shot', name)
}

for (const s of shots) {
  if (s === 'p1-drift') await snap('p1-drift')
  if (s === 'p1-normal') {
    await page.getByRole('button', { name: 'Normal', exact: true }).click()
    await page.waitForTimeout(3500)
    await snap('p1-normal')
  }
  if (s === 'p1-corrected') {
    await page.getByRole('button', { name: 'Corrected', exact: true }).click()
    await page.waitForTimeout(3500)
    await snap('p1-corrected')
  }
  if (s === 'drawer') {
    // click the Die Zone 7 marker (hotspot)
    await page.getByRole('button', { name: 'Feedblock & Flat Die · Zone 7' }).click()
    await page.waitForTimeout(1500)
    await snap('p1-drawer')
    await page.keyboard.press('Escape')
    const close = page.getByRole('button', { name: 'Close' })
    if (await close.isVisible().catch(() => false)) await close.click()
    await page.waitForTimeout(500)
  }
  if (s === 'p2') {
    await page.getByRole('button', { name: 'ROI to Action' }).click()
    await page.waitForTimeout(2500)
    await snap('p2-top')
    const scroll = (y) => page.evaluate((v) => document.querySelector('main').scrollTo({ top: v }), y)
    await scroll(820)
    await page.waitForTimeout(800)
    await snap('p2-mid')
    await scroll(1650)
    await page.waitForTimeout(800)
    await snap('p2-mid2')
    await scroll(99999)
    await page.waitForTimeout(800)
    await snap('p2-bottom')
  }
  if (s === 'flow') {
    // full demo flow: red hotspot → drawer → View ROI Impact → p2 traced
    await page.getByRole('button', { name: 'Feedblock & Flat Die · Zone 7' }).click()
    await page.waitForTimeout(1200)
    await page.locator('aside').getByRole('button', { name: /View ROI Impact/ }).click()
    await page.waitForTimeout(1400)
    await snap('flow-p2-arrival')
    await page.waitForTimeout(2500)
    await snap('flow-p2-traced')
  }
  if (s === 'trace') {
    await page.getByRole('button', { name: /Trace \$229\.5K/ }).click()
    await page.waitForTimeout(1100)
    await snap('p2-trace-1')
    await page.waitForTimeout(2100)
    await snap('p2-trace-2')
    await page.waitForTimeout(1500)
    await snap('p2-trace-3')
  }
  if (s === 'assumptions') {
    await page.getByRole('button', { name: /Show demo assumptions/ }).click()
    await page.waitForTimeout(800)
    await snap('p2-assumptions')
  }
}

console.log('console errors:', errors.length ? errors.slice(0, 10) : 'none')
await browser.close()
