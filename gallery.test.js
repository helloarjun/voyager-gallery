const assert = require('node:assert/strict');
const { readFileSync, readdirSync } = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');

function openGallery() {
  const elements = {};
  const html = readFileSync('docs/index.html', 'utf8');
  for (const [, id] of html.matchAll(/id="([^"]+)"/g)) {
    elements[id] = { addEventListener(name, handler) { this[name] = handler; } };
  }
  const document = {
    getElementById: id => elements[id],
    addEventListener(name, handler) { this[name] = handler; },
  };
  const context = vm.createContext({ document });
  for (const [, file] of html.matchAll(/<script defer src="([^"]+)"/g)) {
    vm.runInContext(readFileSync('docs/' + file, 'utf8'), context);
  }
  return { elements, document };
}

test('each frame has a local PNG and a matching source link', () => {
  const { elements } = openGallery();
  const credits = readFileSync('SOURCES.md', 'utf8');
  const seen = new Set();
  for (let i = 0; i < 7; i++) {
    const image = elements['voyager-image'];
    const file = image.src;
    assert.match(file, /^images\/(009|010|011|012|013|111|112)\.png$/);
    assert.ok(image.alt && elements.title.textContent);
    assert.ok(credits.includes(elements.source.href));
    assert.ok(elements.source.href.includes('Record_' + file.slice(7, 10) + '.'));
    const png = readFileSync('docs/' + file);
    assert.equal(png.subarray(1, 4).toString(), 'PNG');
    assert.equal(png.readUInt32BE(16), 512);
    assert.equal(png.readUInt32BE(20), 384);
    seen.add(file.slice(7));
    elements.advance.click();
  }
  assert.equal(seen.size, 7);
  assert.deepEqual([...seen].sort(), readdirSync('docs/images').sort());
  assert.equal(elements.counter.textContent, '01 / 07');
});

test('arrows and buttons wrap in both directions', () => {
  const { elements, document } = openGallery();
  elements.previous.click();
  assert.equal(elements.counter.textContent, '07 / 07');
  document.keydown({ key: 'ArrowRight' });
  assert.equal(elements.counter.textContent, '01 / 07');
  document.keydown({ key: 'ArrowLeft' });
  elements.next.click();
  assert.equal(elements.title.textContent, 'Jupiter');
});

test('shuffle never repeats the visible frame', () => {
  const { elements } = openGallery();
  for (let i = 0; i < 100; i++) {
    const before = elements['voyager-image'].src;
    elements.random.click();
    assert.notEqual(elements['voyager-image'].src, before);
  }
});
