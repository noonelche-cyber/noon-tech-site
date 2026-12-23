// Run with playwright-core and Edge against a local copy of the static site.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({channel: 'msedge'});
  try {
    const page = await browser.newPage();
    const base = new URL('/apps/kuku/', process.argv[2] || 'http://127.0.0.1:8966');
    await page.goto(base.href);
    const buttons = page.locator('.kk-card .listen');
    assert.equal(await buttons.count(), 12);
    for (const width of [320, 360, 390, 768, 1024, 1300]) {
      await page.setViewportSize({width, height: 740});
      for (const lang of ['fr','es','en','it','nl','de']) {
        await page.selectOption('#site-language', lang);
        const overflow = await buttons.evaluateAll(list => list.filter(b => {
          const range = document.createRange();
          range.selectNodeContents(b);
          return b.scrollWidth > b.clientWidth || range.getClientRects().length !== 1 ||
            b.offsetHeight < 44 || b.closest('figure').scrollWidth > b.closest('figure').clientWidth;
        }).map(b => b.getAttribute('aria-label')));
        assert.deepEqual(overflow, [], width + ' ' + lang);
      }
    }
    await page.goto(new URL('bienvenue/?age=12', base).href);
    await page.waitForSelector('#dicos');
    assert.equal(await page.locator('#dicos article').count(), 10);
    assert.equal(await page.locator('.listen').count(), 11);
    await page.goto(new URL('dico/?d=drek', base).href);
    await page.waitForSelector('.editions section');
    assert.equal(await page.locator('.listen').count(), 0);
    assert.equal(await page.locator('.editions section').count(), 2);
    console.log('KUKU preview checks passed');
  } finally { await browser.close(); }
})();
