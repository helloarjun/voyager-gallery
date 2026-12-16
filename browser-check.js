const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

async function checkView(browser, view, viewport) {
    const page = await browser.newPage({ viewport });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(pathToFileURL(resolve('docs', view)).href);
    const count = view === 'single.html' ? 1 : 2;
    const pictures = page.locator('.container img');
    const waitForPictures = () => page.waitForFunction(n => {
        const photos = [...document.querySelectorAll('.container img')];
        return photos.length === n && photos.every(img =>
            img.naturalWidth > 0 && getComputedStyle(img).opacity === '1');
    }, count, { timeout: 8000 });
    await waitForPictures();
    const before = await pictures.evaluateAll(imgs => imgs.map(img => img.src));
    assert.equal(new Set(before).size, count);
    const boxes = await pictures.evaluateAll(imgs => imgs.map(img => img.getBoundingClientRect().toJSON()));
    for (const box of boxes) {
        assert.ok(box.width > 100 && box.height > 50);
        assert.ok(box.left >= -1 && box.right <= viewport.width + 1);
        assert.ok(box.top >= -1 && box.bottom <= viewport.height + 1);
    }
    if (count === 2) {
        const [a, b] = boxes;
        assert.ok(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
    }

    await pictures.first().click();
    await page.waitForFunction(old =>
        [...document.querySelectorAll('.container img')].every((img, i) => img.src !== old[i]), before);
    await waitForPictures();
    await page.waitForFunction(() => !document.querySelector('audio').paused
        && document.querySelector('audio').currentTime > 0, null, { timeout: 8000 });
    await page.click('#music-control');
    assert.equal(await page.locator('audio').evaluate(a => a.paused), true);
    await page.click('#music-control');
    await page.waitForSelector('.music-control-icon.playing:not(.paused)');
    await page.click('#open-statement');
    await page.waitForSelector('#statement-overlay.active .statement-quote');
    await page.click('#close-statement');
    await page.waitForSelector('#statement-overlay', { state: 'hidden' });
    assert.deepEqual(errors, []);
    await page.screenshot({ path: view.split('.')[0] + '-' + viewport.width + '.png' });
    await page.close();
    console.log(view, viewport.width, 'passed');
}

async function main() {
    const browser = await chromium.launch({ channel: 'chrome' });
    try {
        for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
            for (const view of ['index.html', 'single.html']) {
                await checkView(browser, view, viewport);
            }
        }
    } finally {
        await browser.close();
    }
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
