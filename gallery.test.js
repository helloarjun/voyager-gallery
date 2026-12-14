const assert = require('node:assert/strict');
const { readFileSync, readdirSync } = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');

const read = file => readFileSync('docs/' + file, 'utf8');
const frames = vm.runInNewContext(read('frames.js') + '\nframes');

test('the homepage opens the diptych and keeps both direct links', () => {
    const home = read('index.html');
    assert.equal(home, read('diptych.html'));
    assert.equal(home.match(/class="voyager-image"/g).length, 2);
    assert.match(home, /src="diptych.js"/);
    assert.match(read('single.html'), /id="voyager-image"/);
});

test('both views use the original icons and local player, with no gallery toolbar', () => {
    for (const page of ['index.html', 'single.html']) {
        const html = read(page);
        for (const asset of ['pulsar.svg', 'record.svg', 'player.js', 'frames.js']) {
            assert.ok(html.includes(asset));
        }
        assert.match(html, /This is a present from a small distant world/);
        assert.doesNotMatch(html, /<nav|<figcaption|netlify\.app/);
        for (const [, path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
            if (!path.startsWith('https:')) assert.ok(readFileSync('docs/' + path).length);
        }
    }
    for (const file of ['bach.mp3', 'beethoven.mp3']) {
        assert.ok(readFileSync('docs/golden-record/' + file).length > 1000000);
    }
});

test('only the seven credited images are bundled', () => {
    const credits = readFileSync('SOURCES.md', 'utf8');
    const files = new Set();
    for (const { file, alt, source } of frames) {
        assert.match(file, /^images\/(009|010|011|012|013|111|112)\.png$/);
        assert.ok(alt && credits.includes(source));
        assert.ok(source.includes('Record_' + file.slice(7, 10) + '.'));
        const png = readFileSync('docs/' + file);
        assert.equal(png.subarray(1, 4).toString(), 'PNG');
        assert.equal(png.readUInt32BE(16), 512);
        assert.equal(png.readUInt32BE(20), 384);
        files.add(file.slice(7));
    }
    assert.equal(files.size, 7);
    assert.deepEqual([...files].sort(), readdirSync('docs/images').sort());
});

test('a click changes the frame without an immediate repeat', () => {
    let click;
    let previous;
    const image = { addEventListener(name, fn) { if (name === 'click') click = fn; } };
    vm.runInNewContext(read('script.js'), {
        images: frames,
        document: { getElementById: () => image },
        fadeTo(elements, [index]) {
            assert.ok(frames[index]);
            assert.notEqual(index, previous);
            previous = index;
        },
    });
    for (let i = 0; i < 100; i++) click();
});

test('diptychs use distinct images with non-overlapping desktop positions', () => {
    const context = vm.createContext({
        images: frames, window: { addEventListener() {} },
        document: { querySelectorAll: () => [], querySelector: () => ({ addEventListener() {} }) },
        fadeTo() {},
    });
    vm.runInContext(read('diptych.js'), context);
    for (const [w, h] of [[769, 500], [1024, 768], [1440, 900], [2500, 1440]]) {
        Object.assign(context.window, { innerWidth: w, innerHeight: h });
        for (let i = 0; i < 30; i++) {
            const [first, second] = context.getTwoRandomImageIndices();
            assert.notEqual(first, second);
            const { positions: [a, b], width } = context.getRandomPositions();
            assert.ok(Math.abs(a.x - b.x) >= width || Math.abs(a.y - b.y) >= width * 0.75);
            for (const p of [a, b]) {
                assert.ok(p.x >= 0 && p.x + width <= w);
                assert.ok(p.y >= 0 && p.y + width * 0.75 <= h);
            }
        }
    }
});
